import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_MODEL_ROLE_MAPPINGS } from '@symphony-assistant/models';
import type { ConnectorId, ModelRole, ProviderId } from '@symphony-assistant/shared-types';

export interface RuntimeConfig {
  host: string;
  port: number;
  modelRoleMappings: Record<ModelRole, { provider: ProviderId; modelId: string }>;
  google: {
    clientId?: string;
    clientSecret?: string;
    oauthBaseUrl: string;
    apiBaseUrl: string;
    redirectUri: string;
  };
  providers: {
    openai: { apiKey?: string; baseUrl: string };
    anthropic: { apiKey?: string; baseUrl: string };
  };
  whatsapp: {
    mode: 'simulated';
  };
  approvals: {
    destructiveToolsEnabled: boolean;
  };
}

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../');

const parseEnvFile = (filepath: string): Record<string, string> => {
  if (!fs.existsSync(filepath)) {
    return {};
  }

  const lines = fs.readFileSync(filepath, 'utf8').split(/\r?\n/);
  const parsed: Record<string, string> = {};
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }

    const separator = line.indexOf('=');
    if (separator === -1) {
      continue;
    }

    const key = line.slice(0, separator).trim();
    const value = line
      .slice(separator + 1)
      .trim()
      .replace(/^['"]|['"]$/g, '');
    parsed[key] = value;
  }

  return parsed;
};

const loadProcessEnv = (): Record<string, string> => {
  const envFromFile = {
    ...parseEnvFile(path.join(repoRoot, '.env')),
    ...parseEnvFile(path.join(process.cwd(), '.env'))
  };
  return { ...envFromFile, ...(process.env as Record<string, string>) };
};

export const resolveSymphonyHome = (): string => {
  const env = loadProcessEnv();
  const override = env.SYMPHONY_HOME;
  return override ? override.replace(/^~(?=$|[\\/])/, os.homedir()) : path.join(os.homedir(), '.Symphony-Assistant');
};

export const ensureHomeLayout = (): string => {
  const home = resolveSymphonyHome();
  for (const segment of [
    '',
    'credentials',
    'credentials/google',
    'workspace',
    'logs',
    'data',
    'channels',
    'channels/whatsapp',
    'skills'
  ]) {
    fs.mkdirSync(path.join(home, segment), { recursive: true });
  }

  const soulPath = path.join(home, 'workspace', 'SOUL.md');
  if (!fs.existsSync(soulPath)) {
    fs.writeFileSync(soulPath, '# Symphony SOUL\n', 'utf8');
  }

  const configPath = path.join(home, 'Symphony-Assistant.json');
  if (!fs.existsSync(configPath)) {
    fs.writeFileSync(
      configPath,
      JSON.stringify(
        {
          createdAt: new Date().toISOString(),
          modelRoleMappings: DEFAULT_MODEL_ROLE_MAPPINGS
        },
        null,
        2
      ),
      'utf8'
    );
  }

  return home;
};

export const getSymphonyPaths = () => {
  const home = ensureHomeLayout();
  return {
    home,
    configFile: path.join(home, 'Symphony-Assistant.json'),
    databaseFile: path.join(home, 'data', 'main.db'),
    logDir: path.join(home, 'logs'),
    gatewayLogFile: path.join(home, 'logs', 'gateway.log'),
    googleCredentialDir: path.join(home, 'credentials', 'google'),
    whatsappSessionFile: path.join(home, 'channels', 'whatsapp', 'session.json')
  };
};

const readPersistedConfig = (): Partial<RuntimeConfig> & {
  modelRoleMappings?: Record<ModelRole, { provider: ProviderId; modelId: string }>;
} => {
  const { configFile } = getSymphonyPaths();
  if (!fs.existsSync(configFile)) {
    return {};
  }

  try {
    return JSON.parse(fs.readFileSync(configFile, 'utf8')) as Partial<RuntimeConfig>;
  } catch {
    return {};
  }
};

export const loadRuntimeConfig = (): RuntimeConfig => {
  const env = loadProcessEnv();
  const persisted = readPersistedConfig();
  const host = env.GATEWAY_HOST ?? '127.0.0.1';
  const port = Number(env.GATEWAY_PORT ?? 18789);
  const redirectUri = env.GOOGLE_REDIRECT_URI ?? `http://${host}:${port}/connectors/google/oauth/callback`;

  return {
    host,
    port,
    modelRoleMappings: persisted.modelRoleMappings ?? DEFAULT_MODEL_ROLE_MAPPINGS,
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      oauthBaseUrl: env.GOOGLE_OAUTH_BASE_URL ?? 'https://accounts.google.com/o/oauth2/v2/auth',
      apiBaseUrl: env.GOOGLE_API_BASE_URL ?? 'https://www.googleapis.com',
      redirectUri
    },
    providers: {
      openai: {
        apiKey: env.OPENAI_API_KEY,
        baseUrl: env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1'
      },
      anthropic: {
        apiKey: env.ANTHROPIC_API_KEY,
        baseUrl: env.ANTHROPIC_BASE_URL ?? 'https://api.anthropic.com/v1'
      }
    },
    whatsapp: {
      mode: 'simulated'
    },
    approvals: {
      destructiveToolsEnabled: (env.SYMPHONY_ENABLE_DESTRUCTIVE_TOOLS ?? 'false') === 'true'
    }
  };
};

export const writeJsonFile = (filepath: string, value: unknown): void => {
  fs.mkdirSync(path.dirname(filepath), { recursive: true });
  fs.writeFileSync(filepath, JSON.stringify(value, null, 2), 'utf8');
};

export const readJsonFile = <T>(filepath: string): T | undefined => {
  if (!fs.existsSync(filepath)) {
    return undefined;
  }

  return JSON.parse(fs.readFileSync(filepath, 'utf8')) as T;
};

export const getConnectorCredentialPath = (connectorId: ConnectorId, accountId: string): string => {
  const { googleCredentialDir } = getSymphonyPaths();
  return path.join(googleCredentialDir, `${connectorId}-${accountId}.json`);
};

export const redactSecret = (value?: string): string | undefined => {
  if (!value) {
    return value;
  }
  if (value.length <= 8) {
    return '***';
  }
  return `${value.slice(0, 4)}***${value.slice(-2)}`;
};
