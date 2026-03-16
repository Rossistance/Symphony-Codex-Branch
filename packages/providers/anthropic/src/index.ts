import { loadRuntimeConfig } from '@symphony-assistant/config';
import { DEFAULT_MODEL_ROLE_MAPPINGS } from '@symphony-assistant/models';
import type { ProviderCompletionInput, ProviderCompletionResult, ProviderDescriptor } from '@symphony-assistant/shared-types';

const estimateTokens = (text: string) => Math.max(1, Math.ceil(text.length / 4));

const buildFallback = (input: ProviderCompletionInput, modelId: string): ProviderCompletionResult => ({
  provider: 'anthropic',
  modelId,
  mode: 'fallback',
  text: [
    `Anthropic live credentials were not available, so Symphony used local fallback synthesis for ${modelId}.`,
    `Request summary: ${input.prompt.trim().slice(0, 280)}`
  ].join('\n\n'),
  usage: {
    inputTokens: estimateTokens(input.prompt),
    outputTokens: estimateTokens(input.prompt.slice(0, 280)),
    totalTokens: estimateTokens(input.prompt) + estimateTokens(input.prompt.slice(0, 280)),
    costMinorUnits: 0
  }
});

const extractOutputText = (payload: unknown): string => {
  if (!payload || typeof payload !== 'object') {
    return '';
  }

  const data = payload as {
    content?: Array<{ type?: string; text?: string }>;
  };

  return (data.content ?? [])
    .filter((entry) => entry.type === 'text')
    .map((entry) => entry.text ?? '')
    .join('\n')
    .trim();
};

export const anthropicProvider: ProviderDescriptor = {
  id: 'anthropic',
  label: 'Anthropic',
  defaultModelByRole: {
    chat: DEFAULT_MODEL_ROLE_MAPPINGS.chat.provider === 'anthropic' ? DEFAULT_MODEL_ROLE_MAPPINGS.chat.modelId : 'claude-3-5-sonnet-latest',
    quick: DEFAULT_MODEL_ROLE_MAPPINGS.quick.provider === 'anthropic' ? DEFAULT_MODEL_ROLE_MAPPINGS.quick.modelId : 'claude-3-5-haiku-latest',
    cheap: DEFAULT_MODEL_ROLE_MAPPINGS.cheap.provider === 'anthropic' ? DEFAULT_MODEL_ROLE_MAPPINGS.cheap.modelId : 'claude-3-5-haiku-latest'
  },
  isConfigured() {
    return Boolean(loadRuntimeConfig().providers.anthropic.apiKey);
  },
  async complete(input: ProviderCompletionInput) {
    const runtime = loadRuntimeConfig();
    const apiKey = runtime.providers.anthropic.apiKey;
    const modelId = runtime.modelRoleMappings[input.role].provider === 'anthropic'
      ? runtime.modelRoleMappings[input.role].modelId
      : this.defaultModelByRole[input.role];

    if (!apiKey) {
      return buildFallback(input, modelId);
    }

    try {
      const response = await fetch(`${runtime.providers.anthropic.baseUrl}/messages`, {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          model: modelId,
          max_tokens: 1024,
          system: input.instructions,
          messages: [{ role: 'user', content: input.prompt }]
        })
      });

      if (!response.ok) {
        throw new Error(`Anthropic request failed with status ${response.status}`);
      }

      const payload = (await response.json()) as {
        usage?: { input_tokens?: number; output_tokens?: number };
      };
      const text = extractOutputText(payload);
      return {
        provider: 'anthropic',
        modelId,
        mode: 'live',
        text: text || buildFallback(input, modelId).text,
        usage: {
          inputTokens: payload.usage?.input_tokens ?? estimateTokens(input.prompt),
          outputTokens: payload.usage?.output_tokens ?? estimateTokens(text),
          totalTokens: (payload.usage?.input_tokens ?? estimateTokens(input.prompt)) + (payload.usage?.output_tokens ?? estimateTokens(text)),
          costMinorUnits: 0
        },
        raw: payload
      };
    } catch {
      return buildFallback(input, modelId);
    }
  }
};
