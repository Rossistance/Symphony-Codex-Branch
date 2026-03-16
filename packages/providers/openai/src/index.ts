import { loadRuntimeConfig } from '@symphony-assistant/config';
import { DEFAULT_MODEL_ROLE_MAPPINGS } from '@symphony-assistant/models';
import type { ProviderCompletionInput, ProviderCompletionResult, ProviderDescriptor } from '@symphony-assistant/shared-types';

const estimateTokens = (text: string) => Math.max(1, Math.ceil(text.length / 4));

const buildFallback = (input: ProviderCompletionInput, modelId: string): ProviderCompletionResult => ({
  provider: 'openai',
  modelId,
  mode: 'fallback',
  text: [
    `OpenAI live credentials were not available, so Symphony used local fallback synthesis for ${modelId}.`,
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
    output_text?: string;
    output?: Array<{ content?: Array<{ text?: string }> }>;
  };

  if (typeof data.output_text === 'string' && data.output_text.trim().length > 0) {
    return data.output_text.trim();
  }

  return (data.output ?? [])
    .flatMap((entry) => entry.content ?? [])
    .map((content) => content.text ?? '')
    .join('\n')
    .trim();
};

export const openaiProvider: ProviderDescriptor = {
  id: 'openai',
  label: 'OpenAI',
  defaultModelByRole: {
    chat: DEFAULT_MODEL_ROLE_MAPPINGS.chat.modelId,
    quick: DEFAULT_MODEL_ROLE_MAPPINGS.quick.provider === 'openai' ? DEFAULT_MODEL_ROLE_MAPPINGS.quick.modelId : DEFAULT_MODEL_ROLE_MAPPINGS.chat.modelId,
    cheap: DEFAULT_MODEL_ROLE_MAPPINGS.cheap.modelId
  },
  isConfigured() {
    return Boolean(loadRuntimeConfig().providers.openai.apiKey);
  },
  async complete(input: ProviderCompletionInput) {
    const runtime = loadRuntimeConfig();
    const apiKey = runtime.providers.openai.apiKey;
    const modelId = runtime.modelRoleMappings[input.role].provider === 'openai'
      ? runtime.modelRoleMappings[input.role].modelId
      : this.defaultModelByRole[input.role];

    if (!apiKey) {
      return buildFallback(input, modelId);
    }

    try {
      const response = await fetch(`${runtime.providers.openai.baseUrl}/responses`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: modelId,
          input: [
            ...(input.instructions
              ? [{ role: 'system', content: [{ type: 'input_text', text: input.instructions }] }]
              : []),
            { role: 'user', content: [{ type: 'input_text', text: input.prompt }] }
          ]
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI request failed with status ${response.status}`);
      }

      const payload = (await response.json()) as {
        usage?: { input_tokens?: number; output_tokens?: number; total_tokens?: number };
      };
      const text = extractOutputText(payload);
      return {
        provider: 'openai',
        modelId,
        mode: 'live',
        text: text || buildFallback(input, modelId).text,
        usage: {
          inputTokens: payload.usage?.input_tokens ?? estimateTokens(input.prompt),
          outputTokens: payload.usage?.output_tokens ?? estimateTokens(text),
          totalTokens: payload.usage?.total_tokens ?? estimateTokens(input.prompt) + estimateTokens(text),
          costMinorUnits: 0
        },
        raw: payload
      };
    } catch {
      return buildFallback(input, modelId);
    }
  }
};
