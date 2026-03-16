import type {
  ApprovalStatus,
  ApprovalRequestType,
  ChannelId,
  ConnectorAccount,
  ModelRole,
  ProviderId
} from "./shared-types";

export interface HealthResponse {
  ok: boolean;
  version: string;
  uptimeSeconds: number;
}

export interface StatusResponse {
  gateway: { host: string; port: number; mode: "foreground" | "background" };
  providers: Array<{ provider: ProviderId; connected: boolean }>;
  channels: Array<{ channelId: ChannelId; state: string }>;
  connectors: Array<{ connectorId: string; connectedAccounts: number }>;
}

export interface ConfigResponse {
  gateway: { host: string; port: number };
  modelRoleMappings: Record<ModelRole, { provider: ProviderId; modelId: string }>;
  approvals: { destructiveToolsEnabled: boolean };
}

export interface ChatRequest {
  conversationId?: string;
  input: string;
  surface: "cli" | "dashboard" | "whatsapp";
  requestedSkillId?: string;
  requestedAgentProfileId?: string;
}

export interface ChatResponse {
  requestId: string;
  conversationId: string;
  accepted: boolean;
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

export interface PairingApproveRequest {
  identityId: string;
  channelId: ChannelId;
  note?: string;
}

export interface ApprovalSummary {
  id: string;
  type: ApprovalRequestType;
  status: ApprovalStatus;
  actorId: string;
  createdAt: string;
}

export interface ApprovalResolveRequest {
  resolution: "approved" | "denied" | "cancelled";
  note?: string;
}

export interface TaskRecord {
  id: string;
  title: string;
  status: string;
  dueAt?: string;
  reminderAt?: string;
}

export interface ReminderRecord {
  id: string;
  taskId?: string;
  triggerAt: string;
  deliveryMode: string;
  status: string;
}

export interface ConnectorLoginStartResponse {
  connectorId: string;
  authUrl: string;
  flowId: string;
  expiresAt: string;
}

export interface ConnectorSyncRequest {
  dryRun?: boolean;
}

export interface ConnectorListResponse {
  accounts: ConnectorAccount[];
}
