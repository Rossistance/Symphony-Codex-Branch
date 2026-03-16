import { EventEmitter } from 'node:events';
import { randomUUID } from 'node:crypto';
import { loadRuntimeConfig } from '@symphony-assistant/config';
import { buildSystemPrompt } from '@symphony-assistant/prompts';
import { anthropicProvider } from '@symphony-assistant/providers-anthropic';
import { openaiProvider } from '@symphony-assistant/providers-openai';
import type {
  ChatRequest,
  ChatResponse,
  ModelRole,
  ProviderDescriptor,
  ProviderId,
  RuntimeEvent,
  TaskRecord
} from '@symphony-assistant/shared-types';
import type { SymphonyStorage } from '@symphony-assistant/storage';

const providers: Record<ProviderId, ProviderDescriptor> = {
  openai: openaiProvider,
  anthropic: anthropicProvider
};

export class SymphonyRuntimeCore {
  readonly events = new EventEmitter();

  constructor(private readonly storage: SymphonyStorage) {}

  getProviderStatus() {
    return (Object.values(providers) as ProviderDescriptor[]).map((provider) => {
      const mode: 'live' | 'fallback' = provider.isConfigured() ? 'live' : 'fallback';
      return {
        provider: provider.id,
        connected: provider.isConfigured(),
        mode
      };
    });
  }

  private resolveProvider(role: ModelRole): ProviderDescriptor {
    const runtime = loadRuntimeConfig();
    const preferred = providers[runtime.modelRoleMappings[role].provider];
    if (preferred.isConfigured()) {
      return preferred;
    }

    const alternate = preferred.id === 'openai' ? providers.anthropic : providers.openai;
    return alternate.isConfigured() ? alternate : preferred;
  }

  private emit<T>(type: RuntimeEvent<T>['type'], payload: T) {
    const event: RuntimeEvent<T> = {
      id: randomUUID(),
      type,
      createdAt: new Date().toISOString(),
      payload
    };
    this.events.emit('event', event);
    this.events.emit(type, event);
  }

  async handleChat(request: ChatRequest): Promise<ChatResponse> {
    const requestId = randomUUID();
    const conversationId = request.conversationId ?? randomUUID();
    this.storage.ensureConversation({
      id: conversationId,
      source: request.surface,
      actorId: request.surface === 'whatsapp' ? 'whatsapp-user' : 'owner',
      channel: request.surface === 'whatsapp' ? 'whatsapp' : null
    });

    this.storage.appendMessage({
      id: randomUUID(),
      conversationId,
      role: 'user',
      actorId: request.surface === 'whatsapp' ? 'whatsapp-user' : 'owner',
      content: request.input
    });

    const provider = this.resolveProvider('chat');
    const tasks = this.storage.listTasks().filter((task) => task.status !== 'done' && task.status !== 'cancelled') as TaskRecord[];
    const connectors = this.storage.listConnectorAccounts();
    const completion = await provider.complete({
      prompt: request.input,
      role: 'chat',
      conversationId,
      instructions: buildSystemPrompt({ tasks, connectors })
    });

    this.storage.appendMessage({
      id: randomUUID(),
      conversationId,
      role: 'assistant',
      actorId: 'assistant',
      content: completion.text,
      provider: completion.provider,
      modelId: completion.modelId,
      usage: completion.usage
    });

    this.storage.recordUsage({
      provider: completion.provider,
      modelId: completion.modelId,
      role: 'chat',
      usage: completion.usage
    });

    this.emit('chat.completed', {
      requestId,
      conversationId,
      output: completion.text,
      provider: completion.provider,
      modelId: completion.modelId,
      mode: completion.mode
    });
    this.emit('usage.recorded', {
      provider: completion.provider,
      modelId: completion.modelId,
      usage: completion.usage
    });

    return {
      requestId,
      conversationId,
      accepted: true,
      output: completion.text,
      provider: completion.provider,
      modelId: completion.modelId,
      mode: completion.mode
    };
  }
}

export const createRuntimeCore = (storage: SymphonyStorage) => new SymphonyRuntimeCore(storage);
