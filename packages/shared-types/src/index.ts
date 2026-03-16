export type ProviderId = 'anthropic' | 'openai';

export type ModelRole = 'chat' | 'quick' | 'cheap';

export type SurfaceId =
  | 'cli'
  | 'dashboard'
  | 'whatsapp'
  | 'scheduler'
  | 'connector'
  | 'system';

export type ActorType = 'owner' | 'approved_external' | 'pending_external' | 'system';

export type PermissionClass = 'safe' | 'approval_required' | 'disabled';

export type ApprovalRequestType =
  | 'identity_pairing'
  | 'tool_execution'
  | 'email_send'
  | 'calendar_mutation'
  | 'file_write'
  | 'shell_command'
  | 'browser_action'
  | 'connector_auth'
  | 'skill_install';

export type ApprovalStatus = 'pending' | 'approved' | 'denied' | 'expired' | 'cancelled';

export type ConnectorId =
  | 'gmail'
  | 'google_calendar'
  | 'google_drive'
  | 'dropbox'
  | 'outlook_email'
  | 'outlook_calendar'
  | 'microsoft_teams';

export type ChannelId = 'whatsapp';

export type JsonSchema = Record<string, unknown>;

export interface UsageStats {
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  costMinorUnits?: number;
}

export interface ProviderCompletionInput {
  prompt: string;
  role: ModelRole;
  conversationId?: string;
  instructions?: string;
}

export interface ProviderCompletionResult {
  provider: ProviderId;
  modelId: string;
  text: string;
  usage: UsageStats;
  mode: 'live' | 'fallback';
  raw?: unknown;
}

export interface ProviderDescriptor {
  id: ProviderId;
  label: string;
  defaultModelByRole: Record<ModelRole, string>;
  isConfigured: () => boolean;
  complete(input: ProviderCompletionInput): Promise<ProviderCompletionResult>;
}

export interface HealthResponse {
  ok: boolean;
  version: string;
  uptimeSeconds: number;
}

export interface StatusResponse {
  gateway: { host: string; port: number; mode: 'foreground' | 'background' };
  providers: Array<{ provider: ProviderId; connected: boolean; mode?: 'live' | 'fallback' }>;
  channels: Array<{ channelId: ChannelId; state: string; mode?: string }>;
  connectors: Array<{ connectorId: string; connectedAccounts: number; state?: string }>;
}

export interface ConfigResponse {
  gateway: { host: string; port: number };
  modelRoleMappings: Record<ModelRole, { provider: ProviderId; modelId: string }>;
  approvals: { destructiveToolsEnabled: boolean };
  google: { clientConfigured: boolean; redirectUri: string };
  whatsapp: { mode: string };
}

export interface ChatRequest {
  conversationId?: string;
  input: string;
  surface: 'cli' | 'dashboard' | 'whatsapp';
  requestedSkillId?: string;
  requestedAgentProfileId?: string;
}

export interface ChatResponse {
  requestId: string;
  conversationId: string;
  accepted: boolean;
  output?: string;
  provider?: ProviderId;
  modelId?: string;
  mode?: 'live' | 'fallback';
}

export interface SkillInstallRequest {
  sourcePath: string;
  dryRun?: boolean;
}

export interface SkillInstallResponse {
  installedSkillId: string;
  version: string;
  enabled: boolean;
}

export interface ApprovalSummary {
  id: string;
  type: ApprovalRequestType;
  status: ApprovalStatus;
  actorId: string;
  createdAt: string;
  resolvedAt?: string;
  payload?: Record<string, unknown>;
}

export interface ApprovalResolveRequest {
  resolution: 'approved' | 'denied' | 'cancelled';
  note?: string;
}

export interface TaskRecord {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  dueAt?: string;
  scheduledAt?: string;
  reminderAt?: string;
  ownerIdentityId: string;
  source: string;
  conversationId?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReminderRecord {
  id: string;
  taskId?: string;
  triggerAt: string;
  deliveryMode: string;
  deliveryTarget?: string;
  status: string;
  retryCount: number;
  createdAt: string;
  deliveredAt?: string;
}

export interface ConversationRecord {
  id: string;
  source: SurfaceId;
  channel?: ChannelId | null;
  actorId: string;
  title?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  latestMessage?: MessageRecord;
}

export interface MessageRecord {
  id: string;
  conversationId: string;
  role: 'system' | 'user' | 'assistant' | 'tool';
  actorId?: string;
  content: string;
  provider?: ProviderId;
  modelId?: string;
  usage?: UsageStats;
  createdAt: string;
}

export interface ConnectorCursor {
  syncToken?: string;
  pageToken?: string;
  watermarkTs?: string;
  extra?: Record<string, unknown>;
}

export interface ConnectorAccount {
  id: string;
  connectorId: ConnectorId;
  label: string;
  authType: 'oauth_desktop' | 'api_key' | 'service_account';
  state: 'disconnected' | 'pending_auth' | 'connected' | 'error' | 'revoked';
  scopes: string[];
  credentialRef: string;
  externalAccountId?: string;
  externalAccountEmail?: string;
  settings: Record<string, unknown>;
  cursor?: ConnectorCursor;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectorListResponse {
  accounts: ConnectorAccount[];
}

export interface ConnectorLoginStartResponse {
  connectorId: string;
  authUrl: string;
  flowId: string;
  expiresAt: string;
}

export interface ConnectorLoginCompleteRequest {
  flowId: string;
  code: string;
}

export interface ConnectorSyncRequest {
  dryRun?: boolean;
}

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  from?: string;
  subject?: string;
  snippet?: string;
  receivedAt?: string;
  labels: string[];
}

export interface GmailDraftRequest {
  accountId: string;
  to: string;
  subject: string;
  body: string;
}

export interface GmailSendRequest extends GmailDraftRequest {
  approvalId?: string;
}

export interface CalendarEventRecord {
  id: string;
  summary: string;
  description?: string;
  startAt: string;
  endAt: string;
  status?: string;
  htmlLink?: string;
}

export interface CalendarEventMutationRequest {
  accountId: string;
  approvalId?: string;
  eventId?: string;
  summary: string;
  description?: string;
  startAt: string;
  endAt: string;
}

export interface ChannelSessionRecord {
  id: string;
  channelId: ChannelId;
  state: string;
  mode: string;
  sessionPath?: string;
  health: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface ChannelMessage {
  id: string;
  channelId: ChannelId;
  sessionId: string;
  direction: 'inbound' | 'outbound';
  handle: string;
  displayName?: string;
  text: string;
  createdAt: string;
}

export interface SkillManifest {
  id: string;
  name: string;
  version: string;
  category: string;
  description: string;
  longDescription?: string;
  useCases: string[];
  tags: string[];
  enabledByDefault: boolean;
  createdAt: string;
  updatedAt: string;
  [key: string]: unknown;
}

export interface SkillRecord {
  id: string;
  name: string;
  version: string;
  enabled: boolean;
  installPath: string;
  manifest: SkillManifest;
  createdAt: string;
  updatedAt: string;
}

export interface LogRecord {
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  subsystem: string;
  message: string;
  correlationId?: string;
  data?: unknown;
}

export interface UsageRollupRecord {
  bucketDate: string;
  provider: ProviderId;
  modelId: string;
  role: ModelRole;
  requestCount: number;
  inputTokens: number;
  outputTokens: number;
  costMinorUnits: number;
}

export interface RuntimeSnapshot {
  health: HealthResponse;
  status: StatusResponse;
  approvals: ApprovalSummary[];
  tasks: TaskRecord[];
  reminders: ReminderRecord[];
  connectors: ConnectorAccount[];
  channels: ChannelSessionRecord[];
  usage: UsageRollupRecord[];
  conversations: ConversationRecord[];
  logs: LogRecord[];
  skills: SkillRecord[];
}

export interface RuntimeEvent<T = unknown> {
  id: string;
  type:
    | 'chat.completed'
    | 'task.created'
    | 'task.updated'
    | 'reminder.created'
    | 'approval.created'
    | 'approval.resolved'
    | 'connector.updated'
    | 'connector.synced'
    | 'channel.updated'
    | 'channel.message'
    | 'usage.recorded'
    | 'skill.installed'
    | 'log.recorded';
  createdAt: string;
  payload: T;
}
