import type { ModelRole, ProviderId } from '@symphony-assistant/shared-types';

export interface ModelDescriptor {
  provider: ProviderId;
  modelId: string;
  label: string;
  contextWindow: number;
  costHint: 'cheap' | 'balanced' | 'premium';
}

export const MODEL_CATALOG: Record<ProviderId, Record<ModelRole, ModelDescriptor>> = {
  openai: {
    chat: {
      provider: 'openai',
      modelId: 'gpt-4.1-mini',
      label: 'GPT-4.1 mini',
      contextWindow: 128000,
      costHint: 'balanced'
    },
    quick: {
      provider: 'openai',
      modelId: 'gpt-4.1-nano',
      label: 'GPT-4.1 nano',
      contextWindow: 128000,
      costHint: 'cheap'
    },
    cheap: {
      provider: 'openai',
      modelId: 'gpt-4.1-nano',
      label: 'GPT-4.1 nano',
      contextWindow: 128000,
      costHint: 'cheap'
    }
  },
  anthropic: {
    chat: {
      provider: 'anthropic',
      modelId: 'claude-3-5-sonnet-latest',
      label: 'Claude 3.5 Sonnet',
      contextWindow: 200000,
      costHint: 'premium'
    },
    quick: {
      provider: 'anthropic',
      modelId: 'claude-3-5-haiku-latest',
      label: 'Claude 3.5 Haiku',
      contextWindow: 200000,
      costHint: 'cheap'
    },
    cheap: {
      provider: 'anthropic',
      modelId: 'claude-3-5-haiku-latest',
      label: 'Claude 3.5 Haiku',
      contextWindow: 200000,
      costHint: 'cheap'
    }
  }
};

export const DEFAULT_MODEL_ROLE_MAPPINGS: Record<ModelRole, { provider: ProviderId; modelId: string }> = {
  chat: { provider: 'openai', modelId: MODEL_CATALOG.openai.chat.modelId },
  quick: { provider: 'anthropic', modelId: MODEL_CATALOG.anthropic.quick.modelId },
  cheap: { provider: 'openai', modelId: MODEL_CATALOG.openai.cheap.modelId }
};

export const resolveModelDescriptor = (provider: ProviderId, role: ModelRole, modelId?: string): ModelDescriptor => {
  const providerCatalog = MODEL_CATALOG[provider];
  const exactMatch = Object.values(providerCatalog).find((entry) => entry.modelId === modelId);
  return exactMatch ?? providerCatalog[role];
};
