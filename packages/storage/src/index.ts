import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import type {
  ApprovalResolveRequest,
  ApprovalSummary,
  ApprovalStatus,
  ApprovalRequestType,
  ChannelId,
  ChannelSessionRecord,
  ConnectorAccount,
  ConnectorCursor,
  ConnectorId,
  ConversationRecord,
  LogRecord,
  MessageRecord,
  ReminderRecord,
  RuntimeSnapshot,
  SkillManifest,
  SkillRecord,
  TaskRecord,
  UsageRollupRecord,
  UsageStats
} from '@symphony-assistant/shared-types';

interface JsonObject extends Record<string, unknown> {}

interface TaskCreateInput {
  id: string;
  title: string;
  description?: string;
  status?: string;
  priority?: TaskRecord['priority'];
  dueAt?: string;
  scheduledAt?: string;
  reminderAt?: string;
  ownerIdentityId?: string;
  source?: string;
  conversationId?: string;
}

interface ReminderCreateInput {
  id: string;
  taskId?: string;
  triggerAt: string;
  deliveryMode: string;
  deliveryTarget?: string;
  status?: string;
  retryCount?: number;
}

interface ConversationCreateInput {
  id: string;
  source: string;
  channel?: ChannelId | null;
  actorId: string;
  title?: string;
  status?: string;
}

interface MessageCreateInput {
  id: string;
  conversationId: string;
  role: MessageRecord['role'];
  actorId?: string;
  content: string;
  provider?: MessageRecord['provider'];
  modelId?: string;
  usage?: UsageStats;
}

interface ApprovalCreateInput {
  id: string;
  type: ApprovalRequestType;
  actorId: string;
  payload: JsonObject;
  status?: ApprovalStatus;
}

interface ConnectorAccountUpsertInput {
  id: string;
  connectorId: ConnectorId;
  label: string;
  credentialRef: string;
  state: ConnectorAccount['state'];
  scopes: string[];
  authType?: ConnectorAccount['authType'];
  externalAccountId?: string;
  externalAccountEmail?: string;
  settings?: Record<string, unknown>;
  cursor?: ConnectorCursor;
}

interface OAuthFlowRecord {
  id: string;
  connectorId: ConnectorId;
  state: string;
  codeVerifier: string;
  requestedScopes: string[];
  redirectUri: string;
  status: 'pending' | 'completed' | 'expired' | 'cancelled';
  expiresAt: string;
  createdAt: string;
  completedAt?: string;
}

const nowIso = () => new Date().toISOString();

const fromJson = <T>(value: string | null | undefined, fallback: T): T => {
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../');
const migrationsDir = path.join(repoRoot, 'migrations');

export class SymphonyStorage {
  readonly db: DatabaseSync;

  constructor(dbPath: string) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    this.db = new DatabaseSync(dbPath);
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.runMigrations();
  }

  private runMigrations() {
    this.db.exec(`
      create table if not exists schema_migrations(
        name text primary key,
        applied_at text not null
      );
    `);

    const applied = new Set<string>(
      (this.db.prepare('select name from schema_migrations order by name').all() as Array<{ name: string }>).map((row) => row.name)
    );

    const files = fs
      .readdirSync(migrationsDir)
      .filter((file) => file.endsWith('.sql'))
      .sort((left, right) => left.localeCompare(right));

    for (const file of files) {
      if (applied.has(file)) {
        continue;
      }

      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      this.db.exec(sql);
      this.db.prepare('insert into schema_migrations(name, applied_at) values(?, ?)').run(file, nowIso());
    }
  }

  ensureSeed(manifests: SkillManifest[] = []) {
    const ownerCount = this.db.prepare('select count(1) as n from identities').get() as { n: number };
    if (ownerCount.n === 0) {
      const now = nowIso();
      this.db
        .prepare(
          `insert into identities(id, kind, channel, normalized_handle, display_name, first_seen_at, last_seen_at)
           values(?, ?, ?, ?, ?, ?, ?)`
        )
        .run('owner', 'owner', null, 'owner', 'Owner', now, now);
    }

    if (manifests.length === 0) {
      return;
    }

    this.db.exec('BEGIN');
    try {
      for (const manifest of manifests) {
        const existing = this.db.prepare('select id from installed_skills where id = ?').get(manifest.id) as { id?: string } | undefined;
        if (existing?.id) {
          continue;
        }

        const timestamp = nowIso();
        this.db
          .prepare(
            `insert into installed_skills(id, name, version, install_path, enabled, manifest_json, created_at, updated_at)
             values(@id, @name, @version, @installPath, @enabled, @manifestJson, @createdAt, @updatedAt)`
          )
          .run({
            id: manifest.id,
            name: manifest.name,
            version: manifest.version,
            installPath: `builtin:${manifest.id}`,
            enabled: manifest.enabledByDefault ? 1 : 0,
            manifestJson: JSON.stringify(manifest),
            createdAt: timestamp,
            updatedAt: timestamp
          });
      }
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  createConversation(input: ConversationCreateInput): ConversationRecord {
    const timestamp = nowIso();
    this.db
      .prepare(
        `insert into conversations(id, source, channel, actor_id, title, status, created_at, updated_at)
         values(@id, @source, @channel, @actorId, @title, @status, @createdAt, @updatedAt)`
      )
      .run({
        id: input.id,
        source: input.source,
        channel: input.channel ?? null,
        actorId: input.actorId,
        title: input.title ?? null,
        status: input.status ?? 'active',
        createdAt: timestamp,
        updatedAt: timestamp
      });
    return this.getConversation(input.id)!;
  }

  getConversation(id: string): ConversationRecord | undefined {
    const row = this.db
      .prepare(
        `select id, source, channel, actor_id as actorId, title, status, created_at as createdAt, updated_at as updatedAt
         from conversations where id = ?`
      )
      .get(id) as
      | {
          id: string;
          source: string;
          channel: ChannelId | null;
          actorId: string;
          title?: string | null;
          status: string;
          createdAt: string;
          updatedAt: string;
        }
      | undefined;

    if (!row) {
      return undefined;
    }

    return {
      ...row,
      source: row.source as ConversationRecord['source'],
      channel: row.channel ?? undefined,
      title: row.title ?? undefined
    };
  }

  ensureConversation(input: ConversationCreateInput): ConversationRecord {
    return this.getConversation(input.id) ?? this.createConversation(input);
  }

  listConversations(limit = 50): ConversationRecord[] {
    const rows = this.db
      .prepare(
        `select
           c.id,
           c.source,
           c.channel,
           c.actor_id as actorId,
           c.title,
           c.status,
           c.created_at as createdAt,
           c.updated_at as updatedAt,
           m.id as latestMessageId,
           m.role as latestRole,
           m.actor_id as latestActorId,
           m.content_json as latestContent,
           m.provider as latestProvider,
           m.model_id as latestModelId,
           m.usage_json as latestUsage,
           m.created_at as latestCreatedAt
         from conversations c
         left join messages m on m.id = (
           select id from messages
           where conversation_id = c.id
           order by created_at desc
           limit 1
         )
         order by c.updated_at desc
         limit ?`
      )
      .all(limit) as Array<Record<string, string | null>>;

    return rows.map((row) => {
      const latestMessage =
        row.latestMessageId && row.latestRole && row.latestContent && row.latestCreatedAt
          ? {
              id: row.latestMessageId,
              conversationId: row.id!,
              role: row.latestRole as MessageRecord['role'],
              actorId: row.latestActorId ?? undefined,
              content: fromJson<{ text: string }>(row.latestContent, { text: '' }).text,
              provider: (row.latestProvider as MessageRecord['provider']) ?? undefined,
              modelId: row.latestModelId ?? undefined,
              usage: fromJson<UsageStats | undefined>(row.latestUsage, undefined),
              createdAt: row.latestCreatedAt
            }
          : undefined;

      return {
        id: row.id!,
        source: row.source as ConversationRecord['source'],
        channel: (row.channel as ChannelId | null) ?? undefined,
        actorId: row.actorId!,
        title: row.title ?? undefined,
        status: row.status!,
        createdAt: row.createdAt!,
        updatedAt: row.updatedAt!,
        latestMessage
      };
    });
  }

  listMessages(conversationId: string): MessageRecord[] {
    const rows = this.db
      .prepare(
        `select
           id,
           conversation_id as conversationId,
           role,
           actor_id as actorId,
           content_json as contentJson,
           provider,
           model_id as modelId,
           usage_json as usageJson,
           created_at as createdAt
         from messages
         where conversation_id = ?
         order by created_at asc`
      )
      .all(conversationId) as Array<Record<string, string | null>>;

    return rows.map((row) => ({
      id: row.id!,
      conversationId: row.conversationId!,
      role: row.role as MessageRecord['role'],
      actorId: row.actorId ?? undefined,
      content: fromJson<{ text: string }>(row.contentJson, { text: '' }).text,
      provider: (row.provider as MessageRecord['provider']) ?? undefined,
      modelId: row.modelId ?? undefined,
      usage: fromJson<UsageStats | undefined>(row.usageJson, undefined),
      createdAt: row.createdAt!
    }));
  }

  appendMessage(input: MessageCreateInput): MessageRecord {
    const timestamp = nowIso();
    this.db
      .prepare(
        `insert into messages(id, conversation_id, role, actor_id, content_json, provider, model_id, usage_json, created_at)
         values(@id, @conversationId, @role, @actorId, @contentJson, @provider, @modelId, @usageJson, @createdAt)`
      )
      .run({
        id: input.id,
        conversationId: input.conversationId,
        role: input.role,
        actorId: input.actorId ?? null,
        contentJson: JSON.stringify({ text: input.content }),
        provider: input.provider ?? null,
        modelId: input.modelId ?? null,
        usageJson: input.usage ? JSON.stringify(input.usage) : null,
        createdAt: timestamp
      });

    this.db.prepare('update conversations set updated_at = ? where id = ?').run(timestamp, input.conversationId);

    return {
      id: input.id,
      conversationId: input.conversationId,
      role: input.role,
      actorId: input.actorId,
      content: input.content,
      provider: input.provider,
      modelId: input.modelId,
      usage: input.usage,
      createdAt: timestamp
    };
  }

  listTasks(): TaskRecord[] {
    return this.db
      .prepare(
        `select
           id,
           title,
           description,
           status,
           priority,
           due_at as dueAt,
           scheduled_at as scheduledAt,
           reminder_at as reminderAt,
           owner_identity_id as ownerIdentityId,
           source,
           conversation_id as conversationId,
           completed_at as completedAt,
           created_at as createdAt,
           updated_at as updatedAt
         from tasks
         order by
           case when status in ('open', 'in_progress') then 0 else 1 end,
           coalesce(due_at, updated_at) asc`
      )
      .all() as unknown as TaskRecord[];
  }

  createTask(input: TaskCreateInput): TaskRecord {
    const timestamp = nowIso();
    this.db
      .prepare(
        `insert into tasks(
          id, title, description, status, priority, due_at, scheduled_at, reminder_at,
          owner_identity_id, source, conversation_id, created_at, updated_at, completed_at
        ) values (
          @id, @title, @description, @status, @priority, @dueAt, @scheduledAt, @reminderAt,
          @ownerIdentityId, @source, @conversationId, @createdAt, @updatedAt, @completedAt
        )`
      )
      .run({
        id: input.id,
        title: input.title,
        description: input.description ?? null,
        status: input.status ?? 'open',
        priority: input.priority ?? 'medium',
        dueAt: input.dueAt ?? null,
        scheduledAt: input.scheduledAt ?? null,
        reminderAt: input.reminderAt ?? null,
        ownerIdentityId: input.ownerIdentityId ?? 'owner',
        source: input.source ?? 'local',
        conversationId: input.conversationId ?? null,
        createdAt: timestamp,
        updatedAt: timestamp,
        completedAt: null
      });

    return this.getTask(input.id)!;
  }

  getTask(id: string): TaskRecord | undefined {
    return this.db
      .prepare(
        `select
           id,
           title,
           description,
           status,
           priority,
           due_at as dueAt,
           scheduled_at as scheduledAt,
           reminder_at as reminderAt,
           owner_identity_id as ownerIdentityId,
           source,
           conversation_id as conversationId,
           completed_at as completedAt,
           created_at as createdAt,
           updated_at as updatedAt
         from tasks where id = ?`
      )
      .get(id) as TaskRecord | undefined;
  }

  updateTask(id: string, patch: Partial<Omit<TaskRecord, 'id' | 'createdAt'>>): TaskRecord | undefined {
    const updates: string[] = [];
    const params: Record<string, string | number | bigint | Uint8Array | null> = { id, updatedAt: nowIso() };
    const mapping: Record<string, string> = {
      title: 'title',
      description: 'description',
      status: 'status',
      priority: 'priority',
      dueAt: 'due_at',
      scheduledAt: 'scheduled_at',
      reminderAt: 'reminder_at',
      ownerIdentityId: 'owner_identity_id',
      source: 'source',
      conversationId: 'conversation_id',
      completedAt: 'completed_at'
    };

    for (const [key, column] of Object.entries(mapping)) {
      const value = patch[key as keyof typeof patch];
      if (value !== undefined) {
        updates.push(`${column} = @${key}`);
        params[key] = value ?? null;
      }
    }

    if (updates.length === 0) {
      return this.getTask(id);
    }

    updates.push('updated_at = @updatedAt');
    this.db.prepare(`update tasks set ${updates.join(', ')} where id = @id`).run(params);
    return this.getTask(id);
  }

  listReminders(): ReminderRecord[] {
    return this.db
      .prepare(
        `select
           id,
           task_id as taskId,
           trigger_at as triggerAt,
           delivery_mode as deliveryMode,
           delivery_target as deliveryTarget,
           status,
           retry_count as retryCount,
           created_at as createdAt,
           delivered_at as deliveredAt
         from reminders
         order by trigger_at asc`
      )
      .all() as unknown as ReminderRecord[];
  }

  createReminder(input: ReminderCreateInput): ReminderRecord {
    const timestamp = nowIso();
    this.db
      .prepare(
        `insert into reminders(id, task_id, trigger_at, delivery_mode, delivery_target, status, retry_count, created_at, delivered_at)
         values(@id, @taskId, @triggerAt, @deliveryMode, @deliveryTarget, @status, @retryCount, @createdAt, @deliveredAt)`
      )
      .run({
        id: input.id,
        taskId: input.taskId ?? null,
        triggerAt: input.triggerAt,
        deliveryMode: input.deliveryMode,
        deliveryTarget: input.deliveryTarget ?? null,
        status: input.status ?? 'scheduled',
        retryCount: input.retryCount ?? 0,
        createdAt: timestamp,
        deliveredAt: null
      });
    return this.getReminder(input.id)!;
  }

  getReminder(id: string): ReminderRecord | undefined {
    return this.db
      .prepare(
        `select
           id,
           task_id as taskId,
           trigger_at as triggerAt,
           delivery_mode as deliveryMode,
           delivery_target as deliveryTarget,
           status,
           retry_count as retryCount,
           created_at as createdAt,
           delivered_at as deliveredAt
         from reminders where id = ?`
      )
      .get(id) as ReminderRecord | undefined;
  }

  updateReminder(id: string, patch: Partial<Omit<ReminderRecord, 'id' | 'createdAt'>>): ReminderRecord | undefined {
    const updates: string[] = [];
    const params: Record<string, string | number | bigint | Uint8Array | null> = { id };
    const mapping: Record<string, string> = {
      taskId: 'task_id',
      triggerAt: 'trigger_at',
      deliveryMode: 'delivery_mode',
      deliveryTarget: 'delivery_target',
      status: 'status',
      retryCount: 'retry_count',
      deliveredAt: 'delivered_at'
    };

    for (const [key, column] of Object.entries(mapping)) {
      const value = patch[key as keyof typeof patch];
      if (value !== undefined) {
        updates.push(`${column} = @${key}`);
        params[key] = value ?? null;
      }
    }

    if (updates.length === 0) {
      return this.getReminder(id);
    }

    this.db.prepare(`update reminders set ${updates.join(', ')} where id = @id`).run(params);
    return this.getReminder(id);
  }

  listApprovals(status?: ApprovalStatus): ApprovalSummary[] {
    const sql = status
      ? `select id, request_type as type, status, actor_id as actorId, payload_json as payloadJson, created_at as createdAt, resolved_at as resolvedAt
         from approval_requests
         where status = ?
         order by created_at desc`
      : `select id, request_type as type, status, actor_id as actorId, payload_json as payloadJson, created_at as createdAt, resolved_at as resolvedAt
         from approval_requests
         order by created_at desc`;

    const rows = (status ? this.db.prepare(sql).all(status) : this.db.prepare(sql).all()) as Array<Record<string, string | null>>;
    return rows.map((row) => ({
      id: row.id!,
      type: row.type as ApprovalRequestType,
      status: row.status as ApprovalStatus,
      actorId: row.actorId!,
      createdAt: row.createdAt!,
      resolvedAt: row.resolvedAt ?? undefined,
      payload: fromJson<Record<string, unknown>>(row.payloadJson, {})
    }));
  }

  getApproval(id: string): ApprovalSummary | undefined {
    return this.listApprovals().find((approval) => approval.id === id);
  }

  createApproval(input: ApprovalCreateInput): ApprovalSummary {
    const timestamp = nowIso();
    this.db
      .prepare(
        `insert into approval_requests(id, request_type, actor_id, related_tool_execution_id, payload_json, status, created_at, resolved_at)
         values(@id, @type, @actorId, @relatedToolExecutionId, @payloadJson, @status, @createdAt, @resolvedAt)`
      )
      .run({
        id: input.id,
        type: input.type,
        actorId: input.actorId,
        relatedToolExecutionId: null,
        payloadJson: JSON.stringify(input.payload),
        status: input.status ?? 'pending',
        createdAt: timestamp,
        resolvedAt: null
      });
    return this.getApproval(input.id)!;
  }

  resolveApproval(id: string, request: ApprovalResolveRequest): ApprovalSummary | undefined {
    this.db
      .prepare('update approval_requests set status = ?, resolved_at = ? where id = ?')
      .run(request.resolution === 'approved' ? 'approved' : request.resolution, nowIso(), id);
    return this.getApproval(id);
  }

  recordUsage(row: { provider: string; modelId: string; role: string; usage: UsageStats }): void {
    const bucketDate = nowIso().slice(0, 10);
    const inputTokens = row.usage.inputTokens ?? 0;
    const outputTokens = row.usage.outputTokens ?? 0;
    const costMinorUnits = row.usage.costMinorUnits ?? 0;

    this.db
      .prepare(
        `insert into usage_rollups(bucket_date, provider, model_id, role, request_count, input_tokens, output_tokens, cost_minor_units)
         values(@bucketDate, @provider, @modelId, @role, 1, @inputTokens, @outputTokens, @costMinorUnits)
         on conflict(bucket_date, provider, model_id, role)
         do update set
           request_count = request_count + 1,
           input_tokens = coalesce(input_tokens, 0) + excluded.input_tokens,
           output_tokens = coalesce(output_tokens, 0) + excluded.output_tokens,
           cost_minor_units = coalesce(cost_minor_units, 0) + excluded.cost_minor_units`
      )
      .run({
        bucketDate,
        provider: row.provider,
        modelId: row.modelId,
        role: row.role,
        inputTokens,
        outputTokens,
        costMinorUnits
      });
  }

  listUsageRollups(): UsageRollupRecord[] {
    return this.db
      .prepare(
        `select
           bucket_date as bucketDate,
           provider,
           model_id as modelId,
           role,
           request_count as requestCount,
           coalesce(input_tokens, 0) as inputTokens,
           coalesce(output_tokens, 0) as outputTokens,
           coalesce(cost_minor_units, 0) as costMinorUnits
         from usage_rollups
         order by bucket_date desc, request_count desc`
      )
      .all() as unknown as UsageRollupRecord[];
  }

  listConnectorAccounts(connectorId?: ConnectorId): ConnectorAccount[] {
    const rows = connectorId
      ? (this.db
          .prepare(
            `select id, connector as connectorId, label, credential_ref as credentialRef, state, settings_json as settingsJson,
                    cursor_json as cursorJson, created_at as createdAt, updated_at as updatedAt
             from connector_accounts
             where connector = ?
             order by updated_at desc`
          )
          .all(connectorId) as Array<Record<string, string | null>>)
      : (this.db
          .prepare(
            `select id, connector as connectorId, label, credential_ref as credentialRef, state, settings_json as settingsJson,
                    cursor_json as cursorJson, created_at as createdAt, updated_at as updatedAt
             from connector_accounts
             order by updated_at desc`
          )
          .all() as Array<Record<string, string | null>>);

    return rows.map((row) => {
      const settings = fromJson<Record<string, unknown>>(row.settingsJson, {});
      return {
        id: row.id!,
        connectorId: row.connectorId as ConnectorId,
        label: row.label!,
        authType: (settings.authType as ConnectorAccount['authType']) ?? 'oauth_desktop',
        state: row.state as ConnectorAccount['state'],
        scopes: Array.isArray(settings.scopes) ? (settings.scopes as string[]) : [],
        credentialRef: row.credentialRef!,
        externalAccountId: typeof settings.externalAccountId === 'string' ? settings.externalAccountId : undefined,
        externalAccountEmail: typeof settings.externalAccountEmail === 'string' ? settings.externalAccountEmail : undefined,
        settings,
        cursor: fromJson<ConnectorCursor | undefined>(row.cursorJson, undefined),
        createdAt: row.createdAt!,
        updatedAt: row.updatedAt!
      };
    });
  }

  getConnectorAccount(id: string): ConnectorAccount | undefined {
    return this.listConnectorAccounts().find((account) => account.id === id);
  }

  upsertConnectorAccount(input: ConnectorAccountUpsertInput): ConnectorAccount {
    const timestamp = nowIso();
    const settings = {
      ...(input.settings ?? {}),
      scopes: input.scopes,
      authType: input.authType ?? 'oauth_desktop',
      externalAccountId: input.externalAccountId,
      externalAccountEmail: input.externalAccountEmail
    };

    this.db
      .prepare(
        `insert into connector_accounts(id, connector, label, credential_ref, state, settings_json, cursor_json, created_at, updated_at)
         values(@id, @connectorId, @label, @credentialRef, @state, @settingsJson, @cursorJson, @createdAt, @updatedAt)
         on conflict(id) do update set
           connector = excluded.connector,
           label = excluded.label,
           credential_ref = excluded.credential_ref,
           state = excluded.state,
           settings_json = excluded.settings_json,
           cursor_json = excluded.cursor_json,
           updated_at = excluded.updated_at`
      )
      .run({
        id: input.id,
        connectorId: input.connectorId,
        label: input.label,
        credentialRef: input.credentialRef,
        state: input.state,
        settingsJson: JSON.stringify(settings),
        cursorJson: input.cursor ? JSON.stringify(input.cursor) : null,
        createdAt: timestamp,
        updatedAt: timestamp
      });

    return this.getConnectorAccount(input.id)!;
  }

  recordConnectorEvent(input: { id: string; connectorAccountId: string; eventType: string; remoteId?: string; payload: JsonObject }) {
    this.db
      .prepare(
        `insert into connector_events(id, connector_account_id, event_type, remote_id, payload_json, received_at)
         values(@id, @connectorAccountId, @eventType, @remoteId, @payloadJson, @receivedAt)`
      )
      .run({
        id: input.id,
        connectorAccountId: input.connectorAccountId,
        eventType: input.eventType,
        remoteId: input.remoteId ?? null,
        payloadJson: JSON.stringify(input.payload),
        receivedAt: nowIso()
      });
  }

  listConnectorEvents(connectorAccountId: string): Array<Record<string, unknown>> {
    return this.db
      .prepare(
        `select id, connector_account_id as connectorAccountId, event_type as eventType, remote_id as remoteId,
                payload_json as payloadJson, received_at as receivedAt
         from connector_events
         where connector_account_id = ?
         order by received_at desc`
      )
      .all(connectorAccountId)
      .map((row: unknown) => {
        const typedRow = row as Record<string, string | null>;
        return {
          id: typedRow.id!,
          connectorAccountId: typedRow.connectorAccountId!,
          eventType: typedRow.eventType!,
          remoteId: typedRow.remoteId ?? undefined,
          payload: fromJson<Record<string, unknown>>(typedRow.payloadJson, {}),
          receivedAt: typedRow.receivedAt!
        };
      });
  }

  createOAuthFlow(flow: OAuthFlowRecord): OAuthFlowRecord {
    this.db
      .prepare(
        `insert into connector_auth_flows(
          id, connector_id, state, code_verifier, requested_scopes_json, redirect_uri, status, expires_at, created_at, completed_at
        ) values (
          @id, @connectorId, @state, @codeVerifier, @requestedScopesJson, @redirectUri, @status, @expiresAt, @createdAt, @completedAt
        )`
      )
      .run({
        id: flow.id,
        connectorId: flow.connectorId,
        state: flow.state,
        codeVerifier: flow.codeVerifier,
        requestedScopesJson: JSON.stringify(flow.requestedScopes),
        redirectUri: flow.redirectUri,
        status: flow.status,
        expiresAt: flow.expiresAt,
        createdAt: flow.createdAt,
        completedAt: flow.completedAt ?? null
      });
    return this.getOAuthFlow(flow.id)!;
  }

  getOAuthFlow(id: string): OAuthFlowRecord | undefined {
    const row = this.db
      .prepare(
        `select id, connector_id as connectorId, state, code_verifier as codeVerifier, requested_scopes_json as requestedScopesJson,
                redirect_uri as redirectUri, status, expires_at as expiresAt, created_at as createdAt, completed_at as completedAt
         from connector_auth_flows
         where id = ?`
      )
      .get(id) as Record<string, string | null> | undefined;

    if (!row) {
      return undefined;
    }

    return {
      id: row.id!,
      connectorId: row.connectorId as ConnectorId,
      state: row.state!,
      codeVerifier: row.codeVerifier!,
      requestedScopes: fromJson<string[]>(row.requestedScopesJson, []),
      redirectUri: row.redirectUri!,
      status: row.status as OAuthFlowRecord['status'],
      expiresAt: row.expiresAt!,
      createdAt: row.createdAt!,
      completedAt: row.completedAt ?? undefined
    };
  }

  completeOAuthFlow(id: string): OAuthFlowRecord | undefined {
    this.db.prepare('update connector_auth_flows set status = ?, completed_at = ? where id = ?').run('completed', nowIso(), id);
    return this.getOAuthFlow(id);
  }

  saveChannelSession(session: ChannelSessionRecord): ChannelSessionRecord {
    const createdAt = session.createdAt ?? nowIso();
    const updatedAt = nowIso();

    this.db
      .prepare(
        `insert into channel_sessions(id, channel, state, session_path, health_json, created_at, updated_at)
         values(@id, @channelId, @state, @sessionPath, @healthJson, @createdAt, @updatedAt)
         on conflict(id) do update set
           channel = excluded.channel,
           state = excluded.state,
           session_path = excluded.session_path,
           health_json = excluded.health_json,
           updated_at = excluded.updated_at`
      )
      .run({
        id: session.id,
        channelId: session.channelId,
        state: session.state,
        sessionPath: session.sessionPath ?? null,
        healthJson: JSON.stringify(session.health),
        createdAt,
        updatedAt
      });

    return this.getChannelSession(session.channelId)!;
  }

  getChannelSession(channelId: ChannelId): ChannelSessionRecord | undefined {
    const row = this.db
      .prepare(
        `select id, channel as channelId, state, session_path as sessionPath, health_json as healthJson,
                created_at as createdAt, updated_at as updatedAt
         from channel_sessions
         where channel = ?
         order by updated_at desc
         limit 1`
      )
      .get(channelId) as Record<string, string | null> | undefined;

    if (!row) {
      return undefined;
    }

    const health = fromJson<Record<string, unknown>>(row.healthJson, {});
    return {
      id: row.id!,
      channelId: row.channelId as ChannelId,
      state: row.state!,
      mode: typeof health.mode === 'string' ? health.mode : 'simulated',
      sessionPath: row.sessionPath ?? undefined,
      health,
      createdAt: row.createdAt!,
      updatedAt: row.updatedAt!
    };
  }

  listChannelSessions(): ChannelSessionRecord[] {
    return this.db
      .prepare(
        `select id, channel as channelId, state, session_path as sessionPath, health_json as healthJson,
                created_at as createdAt, updated_at as updatedAt
         from channel_sessions
         order by updated_at desc`
      )
      .all()
      .map((row: unknown) => {
        const typedRow = row as Record<string, string | null>;
        const health = fromJson<Record<string, unknown>>(typedRow.healthJson, {});
        return {
          id: typedRow.id!,
          channelId: typedRow.channelId as ChannelId,
          state: typedRow.state!,
          mode: typeof health.mode === 'string' ? health.mode : 'simulated',
          sessionPath: typedRow.sessionPath ?? undefined,
          health,
          createdAt: typedRow.createdAt!,
          updatedAt: typedRow.updatedAt!
        };
      });
  }

  installSkill(record: SkillRecord): SkillRecord {
    this.db
      .prepare(
        `insert into installed_skills(id, name, version, install_path, enabled, manifest_json, created_at, updated_at)
         values(@id, @name, @version, @installPath, @enabled, @manifestJson, @createdAt, @updatedAt)
         on conflict(id) do update set
           name = excluded.name,
           version = excluded.version,
           install_path = excluded.install_path,
           enabled = excluded.enabled,
           manifest_json = excluded.manifest_json,
           updated_at = excluded.updated_at`
      )
      .run({
        id: record.id,
        name: record.name,
        version: record.version,
        installPath: record.installPath,
        enabled: record.enabled ? 1 : 0,
        manifestJson: JSON.stringify(record.manifest),
        createdAt: record.createdAt,
        updatedAt: record.updatedAt
      });
    return this.listSkills().find((skill) => skill.id === record.id)!;
  }

  listSkills(): SkillRecord[] {
    return this.db
      .prepare(
        `select id, name, version, install_path as installPath, enabled, manifest_json as manifestJson,
                created_at as createdAt, updated_at as updatedAt
         from installed_skills
         order by enabled desc, name asc`
      )
      .all()
      .map((row: unknown) => {
        const typedRow = row as Record<string, string | number>;
        const manifest = JSON.parse(String(typedRow.manifestJson)) as SkillManifest;
        return {
          id: String(typedRow.id),
          name: String(typedRow.name),
          version: String(typedRow.version),
          installPath: String(typedRow.installPath),
          enabled: Number(typedRow.enabled) === 1,
          manifest,
          createdAt: String(typedRow.createdAt),
          updatedAt: String(typedRow.updatedAt)
        };
      });
  }

  setSkillEnabled(skillId: string, enabled: boolean): SkillRecord | undefined {
    this.db.prepare('update installed_skills set enabled = ?, updated_at = ? where id = ?').run(enabled ? 1 : 0, nowIso(), skillId);
    return this.listSkills().find((skill) => skill.id === skillId);
  }

  createMemoryEntry(input: { id: string; kind: string; scope: string; title?: string; body: string; tags?: string[]; source: string }) {
    const timestamp = nowIso();
    this.db
      .prepare(
        `insert into memory_entries(id, kind, scope, title, body, tags_json, source, confidence, created_at, updated_at, archived_at)
         values(@id, @kind, @scope, @title, @body, @tagsJson, @source, @confidence, @createdAt, @updatedAt, @archivedAt)`
      )
      .run({
        id: input.id,
        kind: input.kind,
        scope: input.scope,
        title: input.title ?? null,
        body: input.body,
        tagsJson: JSON.stringify(input.tags ?? []),
        source: input.source,
        confidence: null,
        createdAt: timestamp,
        updatedAt: timestamp,
        archivedAt: null
      });
  }

  listMemoryEntries(limit = 25): Array<Record<string, unknown>> {
    return this.db
      .prepare(
        `select id, kind, scope, title, body, tags_json as tagsJson, source, created_at as createdAt, updated_at as updatedAt
         from memory_entries
         where archived_at is null
         order by updated_at desc
         limit ?`
      )
      .all(limit)
      .map((row: unknown) => {
        const typedRow = row as Record<string, string | null>;
        return {
          id: typedRow.id!,
          kind: typedRow.kind!,
          scope: typedRow.scope!,
          title: typedRow.title ?? undefined,
          body: typedRow.body!,
          tags: fromJson<string[]>(typedRow.tagsJson, []),
          source: typedRow.source!,
          createdAt: typedRow.createdAt!,
          updatedAt: typedRow.updatedAt!
        };
      });
  }

  buildSnapshot(logs: LogRecord[], health: RuntimeSnapshot['health'], status: RuntimeSnapshot['status']): RuntimeSnapshot {
    return {
      health,
      status,
      approvals: this.listApprovals(),
      tasks: this.listTasks(),
      reminders: this.listReminders(),
      connectors: this.listConnectorAccounts(),
      channels: this.listChannelSessions(),
      usage: this.listUsageRollups(),
      conversations: this.listConversations(),
      logs,
      skills: this.listSkills()
    };
  }
}
