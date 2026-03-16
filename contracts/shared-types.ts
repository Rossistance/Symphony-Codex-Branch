export type ProviderId = "anthropic" | "openai";

export type ModelRole = "chat" | "quick" | "cheap";

export type SurfaceId =
  | "cli"
  | "dashboard"
  | "whatsapp"
  | "scheduler"
  | "connector"
  | "system";

export type ActorType =
  | "owner"
  | "approved_external"
  | "pending_external"
  | "system";

export type PermissionClass = "safe" | "approval_required" | "disabled";

export type ApprovalRequestType =
  | "identity_pairing"
  | "tool_execution"
  | "email_send"
  | "calendar_mutation"
  | "file_write"
  | "shell_command"
  | "browser_action"
  | "connector_auth"
  | "skill_install";

export type ApprovalStatus = "pending" | "approved" | "denied" | "expired" | "cancelled";

export type SkillCategory =
  | "orchestration"
  | "research"
  | "knowledge"
  | "coding"
  | "browser_ui"
  | "executive_assistant"
  | "creative_media"
  | "safety_governance"
  | "product_app"
  | "continuous_improvement"
  | "meta";

export type AgentProfileId =
  | "orchestrator"
  | "research"
  | "knowledge"
  | "coding"
  | "browser_ui"
  | "executive_assistant"
  | "creative_media"
  | "safety_governance"
  | "product_app"
  | "continuous_improvement";

export type ToolKind =
  | "function_call"
  | "structured_output"
  | "tool_search"
  | "skill_runtime"
  | "remote_mcp"
  | "gpt_action_style"
  | "app_widget"
  | "web_search"
  | "deep_research"
  | "file_input"
  | "file_search"
  | "retrieval"
  | "embeddings"
  | "shell"
  | "local_shell"
  | "apply_patch"
  | "code_interpreter"
  | "computer_use"
  | "image_generation"
  | "speech_to_text"
  | "realtime_transcription"
  | "text_to_speech"
  | "moderation"
  | "gmail"
  | "google_calendar"
  | "google_drive"
  | "dropbox"
  | "outlook_email"
  | "outlook_calendar"
  | "microsoft_teams"
  | "filesystem"
  | "browser_fetch"
  | "task_store"
  | "reminder_store";

export type ConnectorId =
  | "gmail"
  | "google_calendar"
  | "google_drive"
  | "dropbox"
  | "outlook_email"
  | "outlook_calendar"
  | "microsoft_teams";

export type ChannelId = "whatsapp";

export type JsonSchema = Record<string, unknown>;

export interface SkillExample {
  title: string;
  input: string;
  expectedBehavior: string;
}

export interface SkillEvidence {
  type: "brief" | "catalog" | "official_docs" | "pattern" | "operator_feedback" | "evaluation";
  summary: string;
  sourceRef?: string;
}

export interface ReferencePattern {
  name: string;
  kind: "product" | "skill" | "workflow" | "catalog_entry";
  summary: string;
}

export interface ToolRequirement {
  toolId: string;
  kind: ToolKind | string;
  required: boolean;
  purpose: string;
}

export interface ConnectorRequirement {
  connectorId: ConnectorId;
  required: boolean;
  scopes?: string[];
  purpose: string;
}

export interface PermissionProfile {
  defaultPermissionClass: PermissionClass;
  actionPolicies: ActionPolicy[];
  actorOverrides?: ActorPolicyOverride[];
  requiresOwnerApprovalOnFirstRun: boolean;
  allowPreapprovalRules: boolean;
}

export interface ActionPolicy {
  actionType:
    | "read"
    | "write"
    | "delete"
    | "send"
    | "execute"
    | "connect"
    | "browse"
    | "schedule"
    | "install";
  targetType:
    | "filesystem"
    | "shell"
    | "browser"
    | "email"
    | "calendar"
    | "connector"
    | "skill"
    | "channel"
    | "task"
    | "reminder"
    | "memory";
  permissionClass: PermissionClass;
  conditions?: PolicyCondition[];
}

export interface ActorPolicyOverride {
  actorType: ActorType;
  actionType: string;
  targetType: string;
  permissionClass: PermissionClass;
}

export interface PolicyCondition {
  field: string;
  operator: "eq" | "neq" | "in" | "not_in" | "lt" | "lte" | "gt" | "gte" | "contains";
  value: unknown;
}

export interface PromptFragment {
  role: "system" | "developer" | "tooling";
  content: string;
  priority: number;
}

export interface WorkflowSpec {
  steps: WorkflowStep[];
  timeoutMs?: number;
  retryPolicy?: RetryPolicy;
}

export interface WorkflowStep {
  id: string;
  type: "model" | "tool" | "approval" | "branch" | "transform" | "emit_event";
  name: string;
  inputFrom?: string[];
  outputKey?: string;
  onSuccess?: string;
  onFailure?: string;
}

export interface RetryPolicy {
  maxAttempts: number;
  backoffMs: number;
  multiplier?: number;
}

export interface SideEffectDeclaration {
  type: "filesystem_write" | "shell_execution" | "email_send" | "calendar_mutation" | "browser_automation" | "connector_auth";
  description: string;
}

export interface SourceGroundingPolicy {
  mode: "not_required" | "preferred" | "required";
  minimumEvidenceCount?: number;
  allowUnsourcedAnswer?: boolean;
  freshnessRequired?: boolean;
}

export interface InstallProvenance {
  sourceType: "builtin" | "local_bundle" | "local_git_checkout";
  sourcePath?: string;
  checksum?: string;
  installedBy: string;
}

export interface VettingStatus {
  status: "unreviewed" | "reviewed" | "approved" | "rejected";
  reviewedBy?: string;
  reviewedAt?: string;
  notes?: string;
}

export interface SkillDocs {
  readmeMarkdown?: string;
  changelogMarkdown?: string;
  runbookMarkdown?: string;
}

export interface SkillManifest {
  id: string;
  name: string;
  version: string;
  category: SkillCategory;
  description: string;
  longDescription?: string;
  useCases: string[];
  examples: SkillExample[];
  evidence: SkillEvidence[];
  analogs?: ReferencePattern[];
  agentCompatibility: AgentProfileId[];
  toolRequirements: ToolRequirement[];
  connectorRequirements?: ConnectorRequirement[];
  permissionProfile: PermissionProfile;
  inputSchema: JsonSchema;
  outputSchema?: JsonSchema;
  configSchema?: JsonSchema;
  promptFragments?: PromptFragment[];
  workflow?: WorkflowSpec;
  sideEffects: SideEffectDeclaration[];
  sourceGrounding: SourceGroundingPolicy;
  installProvenance: InstallProvenance;
  vetting: VettingStatus;
  enabledByDefault: boolean;
  tags: string[];
  ownerDocs?: SkillDocs;
  createdAt: string;
  updatedAt: string;
}

export interface AgentProfile {
  id: AgentProfileId;
  name: string;
  description: string;
  primaryJobs: string[];
  preferredModelRole: ModelRole;
  fallbackModelRole?: ModelRole;
  allowedSkillIds: string[];
  preferredSkillIds: string[];
  disallowedToolKinds?: ToolKind[];
  defaultSourceGrounding: SourceGroundingPolicy;
  planningPolicy: PlanningPolicy;
  handoffPolicy: HandoffPolicy;
  outputStyle: OutputStylePolicy;
  evaluationPolicy?: EvaluationPolicy;
  enabled: boolean;
}

export interface PlanningPolicy {
  maxPlanDepth: number;
  allowSubAgentDispatch: boolean;
  allowParallelBranches: boolean;
  requireStructuredPlan: boolean;
}

export interface HandoffPolicy {
  canDispatchTo: AgentProfileId[];
  requireReason: boolean;
  requireApprovalForExternalSideEffects: boolean;
}

export interface OutputStylePolicy {
  defaultFormat: "markdown" | "json" | "plain_text" | "artifact";
  requireCitationsWhenGrounded: boolean;
  preferConcise: boolean;
}

export interface EvaluationPolicy {
  evalTemplateIds: string[];
  autoLogCorrections: boolean;
  autoCreateFailureReview: boolean;
}

export interface ToolDescriptor {
  id: string;
  name: string;
  kind: ToolKind;
  description: string;
  inputSchema: JsonSchema;
  outputSchema?: JsonSchema;
  permissionClass: PermissionClass;
  supportsDryRun: boolean;
  supportsStreaming: boolean;
  sideEffects: SideEffectDeclaration[];
  requiredConnectors?: ConnectorId[];
  healthCheck?: ToolHealthCheck;
}

export interface ToolHealthCheck {
  type: "sync" | "async";
  timeoutMs: number;
}

export interface ConnectorAccount {
  id: string;
  connectorId: ConnectorId;
  label: string;
  authType: "oauth_desktop" | "api_key" | "service_account";
  state: "disconnected" | "pending_auth" | "connected" | "error" | "revoked";
  scopes: string[];
  credentialRef: string;
  externalAccountId?: string;
  externalAccountEmail?: string;
  settings: Record<string, unknown>;
  cursor?: ConnectorCursor;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectorCursor {
  syncToken?: string;
  pageToken?: string;
  watermarkTs?: string;
  extra?: Record<string, unknown>;
}

export interface OAuthDesktopStartRequest {
  connectorId: ConnectorId;
  requestedScopes: string[];
  redirectUri?: string;
}

export interface OAuthDesktopStartResponse {
  flowId: string;
  authUrl: string;
  expiresAt: string;
}

export interface OAuthDesktopCompleteRequest {
  connectorId: ConnectorId;
  flowId: string;
  code: string;
  codeVerifier?: string;
}

export interface OAuthDesktopCompleteResponse {
  connectorAccount: ConnectorAccount;
}

export interface StoredOAuthCredential {
  accessToken?: string;
  refreshToken?: string;
  idToken?: string;
  tokenType?: string;
  expiryDate?: string;
  scope?: string;
}
