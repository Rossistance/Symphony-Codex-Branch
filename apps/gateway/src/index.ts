import { randomUUID } from 'node:crypto';
import path from 'node:path';
import Fastify from 'fastify';
import {
  ensureHomeLayout,
  getSymphonyPaths,
  loadRuntimeConfig
} from '@symphony-assistant/config';
import { createRuntimeCore } from '@symphony-assistant/core';
import { createGoogleCalendarConnector } from '@symphony-assistant/connectors-google-calendar';
import { createGoogleMailConnector } from '@symphony-assistant/connectors-google-mail';
import { createWhatsappChannel } from '@symphony-assistant/channels-whatsapp';
import { createLogger } from '@symphony-assistant/logging';
import { listBuiltinSkillManifests } from '@symphony-assistant/skills-builtins';
import { SkillRegistry } from '@symphony-assistant/skills-runtime';
import { SymphonyStorage } from '@symphony-assistant/storage';
import { summarizeUsage } from '@symphony-assistant/telemetry';
import type {
  ApprovalSummary,
  CalendarEventMutationRequest,
  ChatRequest,
  GmailSendRequest,
  HealthResponse,
  RuntimeEvent,
  StatusResponse,
  TaskRecord
} from '@symphony-assistant/shared-types';

const startedAt = Date.now();
ensureHomeLayout();
const runtimeConfig = loadRuntimeConfig();
const paths = getSymphonyPaths();
const storage = new SymphonyStorage(paths.databaseFile);
const logger = createLogger(paths.logDir);
const core = createRuntimeCore(storage);
const whatsappChannel = createWhatsappChannel(storage);
const gmailConnector = createGoogleMailConnector(storage);
const googleCalendarConnector = createGoogleCalendarConnector(storage);
const skillRegistry = new SkillRegistry(storage);
skillRegistry.syncBuiltins(listBuiltinSkillManifests());

const app = Fastify({ logger: false });
const sseClients = new Set<NodeJS.WritableStream>();

const emitEvent = (event: RuntimeEvent) => {
  const encoded = `data: ${JSON.stringify(event)}\n\n`;
  for (const client of sseClients) {
    client.write(encoded);
  }
};

const buildHealth = (): HealthResponse => ({
  ok: true,
  version: '0.2.0',
  uptimeSeconds: Math.round((Date.now() - startedAt) / 1000)
});

const buildStatus = (): StatusResponse => {
  const connectorAccounts = storage.listConnectorAccounts();
  return {
    gateway: {
      host: runtimeConfig.host,
      port: runtimeConfig.port,
      mode: 'foreground'
    },
    providers: core.getProviderStatus(),
    channels: [
      {
        channelId: 'whatsapp',
        state: whatsappChannel.getSession().state,
        mode: whatsappChannel.getSession().mode
      }
    ],
    connectors: [
      {
        connectorId: 'gmail',
        connectedAccounts: connectorAccounts.filter((account) => account.connectorId === 'gmail' && account.state === 'connected').length,
        state: connectorAccounts.some((account) => account.connectorId === 'gmail' && account.state === 'connected') ? 'connected' : 'idle'
      },
      {
        connectorId: 'google_calendar',
        connectedAccounts: connectorAccounts.filter((account) => account.connectorId === 'google_calendar' && account.state === 'connected').length,
        state: connectorAccounts.some((account) => account.connectorId === 'google_calendar' && account.state === 'connected') ? 'connected' : 'idle'
      }
    ]
  };
};

const logAndEmit = (subsystem: string, message: string, data?: unknown) => {
  const entry = logger.log({
    level: 'info',
    subsystem,
    message,
    data
  });
  emitEvent({
    id: randomUUID(),
    type: 'log.recorded',
    createdAt: entry.timestamp,
    payload: entry
  });
};

const executeApprovedAction = async (approval: ApprovalSummary) => {
  const payload = approval.payload ?? {};

  if (approval.type === 'email_send' && payload.connectorId === 'gmail') {
    return gmailConnector.sendMessage(payload.request as GmailSendRequest);
  }

  if (approval.type === 'calendar_mutation' && payload.connectorId === 'google_calendar') {
    const action = String(payload.action ?? 'create');
    if (action === 'create') {
      return googleCalendarConnector.createEvent(payload.request as CalendarEventMutationRequest);
    }
    if (action === 'update') {
      return googleCalendarConnector.updateEvent(payload.request as CalendarEventMutationRequest);
    }
    if (action === 'cancel') {
      const request = payload.request as { accountId: string; eventId: string };
      return googleCalendarConnector.cancelEvent(request.accountId, request.eventId);
    }
  }

  return undefined;
};

const createApproval = (type: ApprovalSummary['type'], payload: Record<string, unknown>) => {
  const approval = storage.createApproval({
    id: randomUUID(),
    type,
    actorId: 'owner',
    payload
  });
  emitEvent({
    id: randomUUID(),
    type: 'approval.created',
    createdAt: approval.createdAt,
    payload: approval
  });
  return approval;
};

core.events.on('event', (event: RuntimeEvent) => {
  emitEvent(event);
});

app.addHook('onRequest', async (_request, reply) => {
  reply.header('Access-Control-Allow-Origin', '*');
  reply.header('Access-Control-Allow-Headers', 'content-type');
  reply.header('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
});

app.options('/*', async (_request, reply) => {
  reply.code(204).send();
});

app.get('/health', async () => buildHealth());
app.get('/status', async () => buildStatus());
app.get('/config', async () => ({
  gateway: { host: runtimeConfig.host, port: runtimeConfig.port },
  modelRoleMappings: runtimeConfig.modelRoleMappings,
  approvals: runtimeConfig.approvals,
  google: {
    clientConfigured: Boolean(runtimeConfig.google.clientId && runtimeConfig.google.clientSecret),
    redirectUri: runtimeConfig.google.redirectUri
  },
  whatsapp: runtimeConfig.whatsapp
}));

app.get('/logs', async (request) => {
  const limit = Number((request.query as { limit?: string }).limit ?? 200);
  return { path: paths.gatewayLogFile, rows: logger.readRecent(limit) };
});

app.get('/usage', async () => {
  const rows = storage.listUsageRollups();
  return { rows, summary: summarizeUsage(rows) };
});

app.get('/conversations', async () => ({ rows: storage.listConversations() }));
app.get('/conversations/:id/messages', async (request) => ({
  rows: storage.listMessages((request.params as { id: string }).id)
}));

app.post('/chat', async (request) => {
  const body = request.body as ChatRequest;
  const response = await core.handleChat({
    conversationId: body.conversationId,
    input: body.input ?? '',
    surface: body.surface ?? 'dashboard',
    requestedSkillId: body.requestedSkillId,
    requestedAgentProfileId: body.requestedAgentProfileId
  });
  logAndEmit('chat', 'chat completed', {
    requestId: response.requestId,
    conversationId: response.conversationId,
    provider: response.provider,
    modelId: response.modelId,
    mode: response.mode
  });
  return response;
});

app.get('/skills', async () => ({ skills: skillRegistry.list() }));
app.post('/skills/install', async (request) => {
  const body = request.body as { sourcePath: string; dryRun?: boolean };
  if (body.dryRun) {
    return { installedSkillId: 'dry-run', version: 'dry-run', enabled: false };
  }

  const installed = skillRegistry.installFromFile(body.sourcePath);
  emitEvent({
    id: randomUUID(),
    type: 'skill.installed',
    createdAt: installed.updatedAt,
    payload: installed
  });
  return { installedSkillId: installed.id, version: installed.version, enabled: installed.enabled };
});

app.post('/skills/:id/enabled', async (request) => {
  const params = request.params as { id: string };
  const body = request.body as { enabled: boolean };
  const skill = skillRegistry.setEnabled(params.id, body.enabled);
  return { skill };
});

app.get('/approvals', async () => storage.listApprovals());
app.post('/approvals/:id/resolve', async (request, reply) => {
  const params = request.params as { id: string };
  const body = request.body as { resolution: 'approved' | 'denied' | 'cancelled'; note?: string };
  const approval = storage.resolveApproval(params.id, body);
  if (!approval) {
    return reply.code(404).send({ error: 'Approval not found' });
  }

  let executionResult: unknown;
  if (approval.status === 'approved' && approval.payload?.autoExecute) {
    executionResult = await executeApprovedAction(approval);
  }

  emitEvent({
    id: randomUUID(),
    type: 'approval.resolved',
    createdAt: new Date().toISOString(),
    payload: { approval, executionResult }
  });
  return { approval, executionResult };
});

app.get('/tasks', async () => storage.listTasks());
app.post('/tasks', async (request) => {
  const body = request.body as {
    title: string;
    description?: string;
    dueAt?: string;
    priority?: TaskRecord['priority'];
    reminderAt?: string;
    conversationId?: string;
  };
  const task = storage.createTask({
    id: randomUUID(),
    title: body.title,
    description: body.description,
    dueAt: body.dueAt,
    priority: body.priority,
    reminderAt: body.reminderAt,
    conversationId: body.conversationId
  });
  if (body.reminderAt) {
    storage.createReminder({
      id: randomUUID(),
      taskId: task.id,
      triggerAt: body.reminderAt,
      deliveryMode: 'whatsapp',
      deliveryTarget: 'owner'
    });
  }
  emitEvent({
    id: randomUUID(),
    type: 'task.created',
    createdAt: task.createdAt,
    payload: task
  });
  return task;
});

app.patch('/tasks/:id', async (request, reply) => {
  const task = storage.updateTask((request.params as { id: string }).id, request.body as Record<string, unknown>);
  if (!task) {
    return reply.code(404).send({ error: 'Task not found' });
  }
  emitEvent({
    id: randomUUID(),
    type: 'task.updated',
    createdAt: task.updatedAt,
    payload: task
  });
  return task;
});

app.get('/reminders', async () => storage.listReminders());
app.post('/reminders', async (request) => {
  const body = request.body as {
    taskId?: string;
    triggerAt: string;
    deliveryMode?: string;
    deliveryTarget?: string;
  };
  const reminder = storage.createReminder({
    id: randomUUID(),
    taskId: body.taskId,
    triggerAt: body.triggerAt,
    deliveryMode: body.deliveryMode ?? 'whatsapp',
    deliveryTarget: body.deliveryTarget
  });
  emitEvent({
    id: randomUUID(),
    type: 'reminder.created',
    createdAt: reminder.createdAt,
    payload: reminder
  });
  return reminder;
});

app.patch('/reminders/:id', async (request, reply) => {
  const reminder = storage.updateReminder((request.params as { id: string }).id, request.body as Record<string, unknown>);
  if (!reminder) {
    return reply.code(404).send({ error: 'Reminder not found' });
  }
  return reminder;
});

app.get('/channels', async () => [whatsappChannel.getSession()]);
app.get('/channels/whatsapp', async () => whatsappChannel.getSession());
app.post('/channels/whatsapp/login', async () => {
  const result = await whatsappChannel.login();
  emitEvent({
    id: randomUUID(),
    type: 'channel.updated',
    createdAt: new Date().toISOString(),
    payload: result.session
  });
  return result;
});

app.post('/channels/whatsapp/confirm', async (request) => {
  const body = request.body as { pairingCode: string };
  const session = await whatsappChannel.confirmPairing(body.pairingCode);
  emitEvent({
    id: randomUUID(),
    type: 'channel.updated',
    createdAt: session.updatedAt,
    payload: session
  });
  return session;
});

app.post('/channels/whatsapp/logout', async () => {
  const session = await whatsappChannel.logout();
  emitEvent({
    id: randomUUID(),
    type: 'channel.updated',
    createdAt: session.updatedAt,
    payload: session
  });
  return session;
});

app.post('/channels/whatsapp/send', async (request) => {
  const body = request.body as { handle: string; text: string };
  const message = await whatsappChannel.sendMessage(body.handle, body.text);
  emitEvent({
    id: randomUUID(),
    type: 'channel.message',
    createdAt: message.createdAt,
    payload: message
  });
  return message;
});

app.post('/channels/whatsapp/inbound', async (request) => {
  const body = request.body as { handle: string; text: string; displayName?: string; respond?: boolean };
  const inbound = await whatsappChannel.receiveMessage(body.handle, body.text, body.displayName);
  emitEvent({
    id: randomUUID(),
    type: 'channel.message',
    createdAt: inbound.createdAt,
    payload: inbound
  });

  if (body.respond) {
    const chat = await core.handleChat({
      input: body.text,
      surface: 'whatsapp',
      conversationId: `whatsapp:${body.handle}`
    });
    const outbound = await whatsappChannel.sendMessage(body.handle, chat.output ?? '');
    emitEvent({
      id: randomUUID(),
      type: 'channel.message',
      createdAt: outbound.createdAt,
      payload: outbound
    });
    return { inbound, outbound, chat };
  }

  return { inbound };
});

app.get('/connectors', async () => ({ accounts: storage.listConnectorAccounts() }));
app.get('/connectors/google-mail/oauth/start', async () => gmailConnector.startLogin());
app.post('/connectors/google-mail/oauth/complete', async (request) => {
  const body = request.body as { flowId: string; code: string };
  const account = await gmailConnector.completeLogin(body.flowId, body.code);
  emitEvent({
    id: randomUUID(),
    type: 'connector.updated',
    createdAt: account.updatedAt,
    payload: account
  });
  return account;
});

app.get('/connectors/google-calendar/oauth/start', async () => googleCalendarConnector.startLogin());
app.post('/connectors/google-calendar/oauth/complete', async (request) => {
  const body = request.body as { flowId: string; code: string };
  const account = await googleCalendarConnector.completeLogin(body.flowId, body.code);
  emitEvent({
    id: randomUUID(),
    type: 'connector.updated',
    createdAt: account.updatedAt,
    payload: account
  });
  return account;
});

app.get('/connectors/google/oauth/callback', async (request, reply) => {
  const query = request.query as { code?: string; state?: string };
  if (!query.code || !query.state) {
    return reply.code(400).type('text/html').send('<h1>Missing code or state</h1>');
  }

  const flow = storage.getOAuthFlow(query.state);
  if (!flow) {
    return reply.code(404).type('text/html').send('<h1>Unknown connector flow</h1>');
  }

  if (flow.connectorId === 'gmail') {
    await gmailConnector.completeLogin(flow.id, query.code);
  } else {
    await googleCalendarConnector.completeLogin(flow.id, query.code);
  }

  return reply.type('text/html').send('<h1>Connector login complete</h1><p>You can return to the dashboard.</p>');
});

app.get('/connectors/gmail/messages', async (request) => {
  const query = request.query as { accountId: string; q?: string; maxResults?: string };
  return {
    rows: await gmailConnector.listMessages(query.accountId, query.q ?? '', Number(query.maxResults ?? 10))
  };
});

app.post('/connectors/gmail/drafts', async (request) => gmailConnector.createDraft(request.body as GmailSendRequest));
app.post('/connectors/gmail/send', async (request) => {
  const body = request.body as GmailSendRequest;
  const approval = createApproval('email_send', {
    connectorId: 'gmail',
    action: 'send',
    request: body,
    autoExecute: true
  });
  return { status: 'pending_approval', approval };
});
app.post('/connectors/gmail/sync', async (request) => {
  const body = request.body as { accountId: string };
  const result = await gmailConnector.sync(body.accountId);
  emitEvent({
    id: randomUUID(),
    type: 'connector.synced',
    createdAt: new Date().toISOString(),
    payload: result
  });
  return result;
});

app.get('/connectors/google-calendar/events', async (request) => {
  const query = request.query as { accountId: string; timeMin?: string; timeMax?: string };
  return {
    rows: await googleCalendarConnector.listEvents(query.accountId, query.timeMin, query.timeMax)
  };
});

app.post('/connectors/google-calendar/events', async (request) => {
  const body = request.body as CalendarEventMutationRequest;
  const approval = createApproval('calendar_mutation', {
    connectorId: 'google_calendar',
    action: 'create',
    request: body,
    autoExecute: true
  });
  return { status: 'pending_approval', approval };
});

app.put('/connectors/google-calendar/events/:id', async (request) => {
  const params = request.params as { id: string };
  const body = request.body as CalendarEventMutationRequest;
  const approval = createApproval('calendar_mutation', {
    connectorId: 'google_calendar',
    action: 'update',
    request: { ...body, eventId: params.id },
    autoExecute: true
  });
  return { status: 'pending_approval', approval };
});

app.delete('/connectors/google-calendar/events/:id', async (request) => {
  const params = request.params as { id: string };
  const query = request.query as { accountId: string };
  const approval = createApproval('calendar_mutation', {
    connectorId: 'google_calendar',
    action: 'cancel',
    request: { accountId: query.accountId, eventId: params.id },
    autoExecute: true
  });
  return { status: 'pending_approval', approval };
});

app.post('/connectors/google-calendar/sync', async (request) => {
  const body = request.body as { accountId: string };
  const result = await googleCalendarConnector.sync(body.accountId);
  emitEvent({
    id: randomUUID(),
    type: 'connector.synced',
    createdAt: new Date().toISOString(),
    payload: result
  });
  return result;
});

app.get('/dashboard/snapshot', async () => storage.buildSnapshot(logger.readRecent(200), buildHealth(), buildStatus()));

const registerSse = async (_request: unknown, reply: { raw: NodeJS.WritableStream & { on: (event: string, handler: () => void) => void }; header: (name: string, value: string) => void }) => {
  reply.header('Content-Type', 'text/event-stream');
  reply.header('Cache-Control', 'no-cache');
  reply.header('Connection', 'keep-alive');
  sseClients.add(reply.raw);
  reply.raw.write(`data: ${JSON.stringify({ type: 'ready', payload: { status: buildStatus() } })}\n\n`);
  reply.raw.on('close', () => {
    sseClients.delete(reply.raw);
  });
};

app.get('/events', registerSse);
app.get('/events/stream', registerSse);

const reminderTimer = setInterval(async () => {
  const due = storage
    .listReminders()
    .filter((reminder) => reminder.status === 'scheduled' && new Date(reminder.triggerAt).getTime() <= Date.now());
  for (const reminder of due) {
    try {
      if (reminder.deliveryMode === 'whatsapp' && whatsappChannel.getSession().state === 'connected') {
        await whatsappChannel.sendMessage(reminder.deliveryTarget ?? 'owner', `Reminder due: ${reminder.taskId ?? reminder.id}`);
      }
      storage.updateReminder(reminder.id, {
        status: 'delivered',
        deliveredAt: new Date().toISOString()
      });
    } catch {
      storage.updateReminder(reminder.id, {
        retryCount: reminder.retryCount + 1
      });
    }
  }
}, 15_000);

app.addHook('onClose', async () => {
  clearInterval(reminderTimer);
});

const isDirectRun =
  Boolean(process.argv[1]) &&
  (process.argv[1].endsWith(path.join('gateway', 'src', 'index.ts')) || process.argv[1].endsWith(path.join('gateway', 'dist', 'index.js')));

if (isDirectRun) {
  app.listen({ host: runtimeConfig.host, port: runtimeConfig.port }).then(() => {
    console.log(`Gateway running on http://${runtimeConfig.host}:${runtimeConfig.port}`);
  });
}

export { app };
