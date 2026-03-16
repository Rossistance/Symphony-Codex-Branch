import React, { FormEvent, startTransition, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

type TabId = 'command' | 'tasks' | 'approvals' | 'connectors' | 'usage' | 'logs' | 'settings';

interface Snapshot {
  health: { ok: boolean; version: string; uptimeSeconds: number };
  status: {
    gateway: { host: string; port: number; mode: string };
    providers: Array<{ provider: string; connected: boolean; mode?: string }>;
    channels: Array<{ channelId: string; state: string; mode?: string }>;
    connectors: Array<{ connectorId: string; connectedAccounts: number; state?: string }>;
  };
  approvals: Array<{ id: string; type: string; status: string; createdAt: string; payload?: Record<string, unknown> }>;
  tasks: Array<{ id: string; title: string; status: string; priority: string; dueAt?: string; reminderAt?: string; updatedAt: string }>;
  reminders: Array<{ id: string; taskId?: string; triggerAt: string; deliveryMode: string; status: string }>;
  connectors: Array<{ id: string; connectorId: string; label: string; state: string; settings?: Record<string, unknown> }>;
  channels: Array<{ channelId: string; state: string; mode: string; health: Record<string, unknown> }>;
  usage: Array<{ bucketDate: string; provider: string; modelId: string; role: string; requestCount: number; inputTokens: number; outputTokens: number }>;
  conversations: Array<{
    id: string;
    title?: string;
    actorId: string;
    source: string;
    updatedAt: string;
    latestMessage?: { content: string; createdAt: string; provider?: string; modelId?: string };
  }>;
  logs: Array<{ timestamp: string; level: string; subsystem: string; message: string }>;
  skills: Array<{ id: string; name: string; enabled: boolean; version: string }>;
}

interface RuntimeEvent {
  id: string;
  type: string;
  createdAt: string;
  payload: unknown;
}

const apiBase = import.meta.env.VITE_GATEWAY_URL ?? 'http://127.0.0.1:18789';
const tabs: Array<{ id: TabId; label: string }> = [
  { id: 'command', label: 'Command' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'approvals', label: 'Approvals' },
  { id: 'connectors', label: 'Connectors' },
  { id: 'usage', label: 'Usage' },
  { id: 'logs', label: 'Logs' },
  { id: 'settings', label: 'Settings' }
];

const jsonFetch = async <T,>(target: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${apiBase}${target}`, {
    headers: { 'content-type': 'application/json' },
    ...init
  });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json() as Promise<T>;
};

function App() {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [events, setEvents] = useState<RuntimeEvent[]>([]);
  const [activeTab, setActiveTab] = useState<TabId>('command');
  const [selectedConversationId, setSelectedConversationId] = useState<string>();
  const [chatInput, setChatInput] = useState('');
  const [taskDraft, setTaskDraft] = useState({ title: '', dueAt: '', priority: 'medium' });
  const [reminderDraft, setReminderDraft] = useState({ triggerAt: '', deliveryMode: 'whatsapp' });
  const [gmailDraft, setGmailDraft] = useState({ to: '', subject: '', body: '' });
  const [calendarDraft, setCalendarDraft] = useState({ summary: '', startAt: '', endAt: '', description: '' });
  const [gmailMessages, setGmailMessages] = useState<Array<{ id: string; subject?: string; snippet?: string; from?: string }>>([]);
  const [calendarEvents, setCalendarEvents] = useState<Array<{ id: string; summary: string; startAt: string; endAt: string; status?: string }>>([]);
  const [statusLine, setStatusLine] = useState('Gateway snapshot loading');

  const loadSnapshot = async () => {
    const next = await jsonFetch<Snapshot>('/dashboard/snapshot');
    startTransition(() => {
      setSnapshot(next);
      setSelectedConversationId((current) => current ?? next.conversations[0]?.id);
    });
  };

  useEffect(() => {
    void loadSnapshot();
    const eventSource = new EventSource(`${apiBase}/events/stream`);
    eventSource.onmessage = (message) => {
      const event = JSON.parse(message.data) as RuntimeEvent;
      startTransition(() => {
        setEvents((current) => [event, ...current].slice(0, 20));
      });
      if (event.type !== 'ready') {
        void loadSnapshot();
      }
    };
    eventSource.onerror = () => setStatusLine('Live updates disconnected');
    return () => eventSource.close();
  }, []);

  const deferredConversations = useDeferredValue(snapshot?.conversations ?? []);
  const selectedConversation = deferredConversations.find((conversation) => conversation.id === selectedConversationId) ?? deferredConversations[0];
  const pendingApprovals = snapshot?.approvals.filter((approval) => approval.status === 'pending') ?? [];
  const liveAccounts = snapshot?.connectors.filter((account) => account.state === 'connected') ?? [];
  const usageSummary = useMemo(() => {
    const rows = snapshot?.usage ?? [];
    return rows.reduce(
      (summary, row) => ({
        requests: summary.requests + row.requestCount,
        inputTokens: summary.inputTokens + row.inputTokens,
        outputTokens: summary.outputTokens + row.outputTokens
      }),
      { requests: 0, inputTokens: 0, outputTokens: 0 }
    );
  }, [snapshot]);

  const gmailAccount = snapshot?.connectors.find((account) => account.connectorId === 'gmail');
  const calendarAccount = snapshot?.connectors.find((account) => account.connectorId === 'google_calendar');

  const refreshConnectorData = async () => {
    if (gmailAccount) {
      const gmail = await jsonFetch<{ rows: Array<{ id: string; subject?: string; snippet?: string; from?: string }> }>(
        `/connectors/gmail/messages?accountId=${encodeURIComponent(gmailAccount.id)}`
      );
      setGmailMessages(gmail.rows);
    } else {
      setGmailMessages([]);
    }

    if (calendarAccount) {
      const calendar = await jsonFetch<{ rows: Array<{ id: string; summary: string; startAt: string; endAt: string; status?: string }> }>(
        `/connectors/google-calendar/events?accountId=${encodeURIComponent(calendarAccount.id)}`
      );
      setCalendarEvents(calendar.rows);
    } else {
      setCalendarEvents([]);
    }
  };

  useEffect(() => {
    void refreshConnectorData();
  }, [gmailAccount?.id, calendarAccount?.id, snapshot?.approvals.length]);

  const submitChat = async (event: FormEvent) => {
    event.preventDefault();
    if (!chatInput.trim()) {
      return;
    }
    setStatusLine('Dispatching command');
    await jsonFetch('/chat', {
      method: 'POST',
      body: JSON.stringify({
        conversationId: selectedConversation?.id,
        input: chatInput,
        surface: 'dashboard'
      })
    });
    setChatInput('');
    setStatusLine('Command completed');
    await loadSnapshot();
  };

  const createTask = async (event: FormEvent) => {
    event.preventDefault();
    await jsonFetch('/tasks', {
      method: 'POST',
      body: JSON.stringify({
        title: taskDraft.title,
        dueAt: taskDraft.dueAt || undefined,
        priority: taskDraft.priority,
        reminderAt: reminderDraft.triggerAt || undefined
      })
    });
    setTaskDraft({ title: '', dueAt: '', priority: 'medium' });
    setReminderDraft({ triggerAt: '', deliveryMode: 'whatsapp' });
    await loadSnapshot();
  };

  const resolveApproval = async (approvalId: string, resolution: 'approved' | 'denied') => {
    await jsonFetch(`/approvals/${approvalId}/resolve`, {
      method: 'POST',
      body: JSON.stringify({ resolution })
    });
    await loadSnapshot();
    await refreshConnectorData();
  };

  const connectGoogle = async (connector: 'google-mail' | 'google-calendar') => {
    const start = await jsonFetch<{ flowId: string; authUrl: string }>(`/connectors/${connector}/oauth/start`);
    if (start.authUrl.startsWith('local://')) {
      await jsonFetch(`/connectors/${connector}/oauth/complete`, {
        method: 'POST',
        body: JSON.stringify({ flowId: start.flowId, code: 'simulated' })
      });
      setStatusLine(`${connector} connected in simulated mode`);
      await loadSnapshot();
      return;
    }

    window.open(start.authUrl, '_blank', 'noopener,noreferrer');
    setStatusLine(`Waiting for ${connector} OAuth callback`);
    window.setTimeout(() => {
      void loadSnapshot();
    }, 3000);
  };

  const sendGmail = async (event: FormEvent) => {
    event.preventDefault();
    if (!gmailAccount) {
      return;
    }
    await jsonFetch('/connectors/gmail/send', {
      method: 'POST',
      body: JSON.stringify({
        accountId: gmailAccount.id,
        ...gmailDraft
      })
    });
    setGmailDraft({ to: '', subject: '', body: '' });
    setStatusLine('Queued Gmail send for approval');
    await loadSnapshot();
  };

  const createCalendarEvent = async (event: FormEvent) => {
    event.preventDefault();
    if (!calendarAccount) {
      return;
    }
    await jsonFetch('/connectors/google-calendar/events', {
      method: 'POST',
      body: JSON.stringify({
        accountId: calendarAccount.id,
        ...calendarDraft
      })
    });
    setCalendarDraft({ summary: '', startAt: '', endAt: '', description: '' });
    setStatusLine('Queued calendar event for approval');
    await loadSnapshot();
  };

  if (!snapshot) {
    return <main className="loading">Loading Symphony control plane...</main>;
  }

  return (
    <main className="shell">
      <aside className="rail">
        <div className="brand">
          <span className="eyebrow">Symphony Runtime</span>
          <h1>MMP Command Center</h1>
          <p>{statusLine}</p>
        </div>
        <nav className="tabs">
          {tabs.map((tab) => (
            <button key={tab.id} className={tab.id === activeTab ? 'tab active' : 'tab'} onClick={() => setActiveTab(tab.id)}>
              {tab.label}
            </button>
          ))}
        </nav>
        <section className="eventFeed">
          <h2>Activity</h2>
          {events.map((event) => (
            <article key={event.id} className="eventCard">
              <strong>{event.type}</strong>
              <span>{new Date(event.createdAt).toLocaleTimeString()}</span>
            </article>
          ))}
        </section>
      </aside>

      <section className="workspace">
        <header className="hero">
          <div className="heroText">
            <span className="eyebrow">Local-first operations dashboard</span>
            <h2>{snapshot.health.ok ? 'Runtime online' : 'Runtime degraded'}</h2>
            <p>One gateway, live approvals, connector orchestration, and dashboard-native command execution.</p>
          </div>
          <div className="metrics">
            <article className="metric">
              <span>Pending approvals</span>
              <strong>{pendingApprovals.length}</strong>
            </article>
            <article className="metric">
              <span>Connected accounts</span>
              <strong>{liveAccounts.length}</strong>
            </article>
            <article className="metric">
              <span>Requests today</span>
              <strong>{usageSummary.requests}</strong>
            </article>
            <article className="metric">
              <span>Gateway uptime</span>
              <strong>{snapshot.health.uptimeSeconds}s</strong>
            </article>
          </div>
        </header>

        {activeTab === 'command' && (
          <section className="panelGrid">
            <article className="panel wide">
              <div className="panelHeader">
                <div>
                  <span className="eyebrow">Conversations</span>
                  <h3>Command stream</h3>
                </div>
                <div className="pillRow">
                  {snapshot.status.providers.map((provider) => (
                    <span key={provider.provider} className={provider.connected ? 'pill live' : 'pill fallback'}>
                      {provider.provider} {provider.mode}
                    </span>
                  ))}
                </div>
              </div>
              <div className="commandLayout">
                <div className="conversationList">
                  {deferredConversations.map((conversation) => (
                    <button
                      key={conversation.id}
                      className={conversation.id === selectedConversation?.id ? 'conversation active' : 'conversation'}
                      onClick={() => setSelectedConversationId(conversation.id)}
                    >
                      <strong>{conversation.title ?? conversation.actorId}</strong>
                      <span>{conversation.latestMessage?.content?.slice(0, 72) ?? 'No messages yet'}</span>
                    </button>
                  ))}
                </div>
                <div className="messageWell">
                  <h4>{selectedConversation?.title ?? 'New command'}</h4>
                  <p>{selectedConversation?.latestMessage?.content ?? 'Use the composer to send a command into the shared gateway runtime.'}</p>
                </div>
              </div>
              <form className="stack" onSubmit={submitChat}>
                <textarea value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="Ask Symphony to route, plan, or execute work." />
                <button className="primary">Run command</button>
              </form>
            </article>

            <article className="panel">
              <span className="eyebrow">Runtime status</span>
              <h3>Surfaces and channels</h3>
              <div className="stack compact">
                {snapshot.status.channels.map((channel) => (
                  <div key={channel.channelId} className="statusRow">
                    <strong>{channel.channelId}</strong>
                    <span>{channel.state}</span>
                  </div>
                ))}
                {snapshot.status.connectors.map((connector) => (
                  <div key={connector.connectorId} className="statusRow">
                    <strong>{connector.connectorId}</strong>
                    <span>{connector.connectedAccounts} accounts</span>
                  </div>
                ))}
              </div>
            </article>
          </section>
        )}

        {activeTab === 'tasks' && (
          <section className="panelGrid">
            <article className="panel wide">
              <span className="eyebrow">Task plane</span>
              <h3>Local-first tasks and reminders</h3>
              <div className="list">
                {snapshot.tasks.map((task) => (
                  <div key={task.id} className="listRow">
                    <strong>{task.title}</strong>
                    <span>{task.status} · {task.priority}</span>
                  </div>
                ))}
              </div>
            </article>
            <article className="panel">
              <span className="eyebrow">Create task</span>
              <h3>Schedule work</h3>
              <form className="stack" onSubmit={createTask}>
                <input value={taskDraft.title} onChange={(event) => setTaskDraft({ ...taskDraft, title: event.target.value })} placeholder="Task title" />
                <input type="datetime-local" value={taskDraft.dueAt} onChange={(event) => setTaskDraft({ ...taskDraft, dueAt: event.target.value })} />
                <select value={taskDraft.priority} onChange={(event) => setTaskDraft({ ...taskDraft, priority: event.target.value })}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
                <input type="datetime-local" value={reminderDraft.triggerAt} onChange={(event) => setReminderDraft({ ...reminderDraft, triggerAt: event.target.value })} />
                <button className="primary">Create task</button>
              </form>
            </article>
          </section>
        )}

        {activeTab === 'approvals' && (
          <section className="panelGrid">
            <article className="panel wide">
              <span className="eyebrow">Approval queue</span>
              <h3>Owner decisions</h3>
              <div className="list">
                {snapshot.approvals.map((approval) => (
                  <div key={approval.id} className="approvalCard">
                    <div>
                      <strong>{approval.type}</strong>
                      <p>{approval.payload?.connectorId ? String(approval.payload.connectorId) : 'Runtime side effect'}</p>
                    </div>
                    <div className="pillRow">
                      <span className={approval.status === 'pending' ? 'pill fallback' : 'pill live'}>{approval.status}</span>
                      {approval.status === 'pending' && (
                        <>
                          <button className="ghost" onClick={() => void resolveApproval(approval.id, 'approved')}>Approve</button>
                          <button className="ghost" onClick={() => void resolveApproval(approval.id, 'denied')}>Deny</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </section>
        )}

        {activeTab === 'connectors' && (
          <section className="panelGrid">
            <article className="panel">
              <span className="eyebrow">Accounts</span>
              <h3>Google surfaces</h3>
              <div className="stack compact">
                <button className="primary" onClick={() => void connectGoogle('google-mail')}>Connect Gmail</button>
                <button className="primary" onClick={() => void connectGoogle('google-calendar')}>Connect Calendar</button>
                {snapshot.connectors.map((account) => (
                  <div key={account.id} className="statusRow">
                    <strong>{account.connectorId}</strong>
                    <span>{account.label}</span>
                  </div>
                ))}
              </div>
            </article>
            <article className="panel">
              <span className="eyebrow">Gmail</span>
              <h3>Inbox + send pipeline</h3>
              <form className="stack" onSubmit={sendGmail}>
                <input value={gmailDraft.to} onChange={(event) => setGmailDraft({ ...gmailDraft, to: event.target.value })} placeholder="To" />
                <input value={gmailDraft.subject} onChange={(event) => setGmailDraft({ ...gmailDraft, subject: event.target.value })} placeholder="Subject" />
                <textarea value={gmailDraft.body} onChange={(event) => setGmailDraft({ ...gmailDraft, body: event.target.value })} placeholder="Message body" />
                <button className="primary" disabled={!gmailAccount}>Queue send for approval</button>
              </form>
              <div className="list">
                {gmailMessages.map((message) => (
                  <div key={message.id} className="listRow">
                    <strong>{message.subject ?? 'Untitled'}</strong>
                    <span>{message.from ?? ''}</span>
                  </div>
                ))}
              </div>
            </article>
            <article className="panel">
              <span className="eyebrow">Calendar</span>
              <h3>Meeting operations</h3>
              <form className="stack" onSubmit={createCalendarEvent}>
                <input value={calendarDraft.summary} onChange={(event) => setCalendarDraft({ ...calendarDraft, summary: event.target.value })} placeholder="Event summary" />
                <input type="datetime-local" value={calendarDraft.startAt} onChange={(event) => setCalendarDraft({ ...calendarDraft, startAt: event.target.value })} />
                <input type="datetime-local" value={calendarDraft.endAt} onChange={(event) => setCalendarDraft({ ...calendarDraft, endAt: event.target.value })} />
                <textarea value={calendarDraft.description} onChange={(event) => setCalendarDraft({ ...calendarDraft, description: event.target.value })} placeholder="Description" />
                <button className="primary" disabled={!calendarAccount}>Queue event for approval</button>
              </form>
              <div className="list">
                {calendarEvents.map((event) => (
                  <div key={event.id} className="listRow">
                    <strong>{event.summary}</strong>
                    <span>{event.startAt}</span>
                  </div>
                ))}
              </div>
            </article>
          </section>
        )}

        {activeTab === 'usage' && (
          <section className="panelGrid">
            <article className="panel wide">
              <span className="eyebrow">Provider telemetry</span>
              <h3>Usage rollups</h3>
              <div className="list">
                {snapshot.usage.map((row) => (
                  <div key={`${row.bucketDate}-${row.provider}-${row.modelId}`} className="listRow">
                    <strong>{row.provider} · {row.modelId}</strong>
                    <span>{row.requestCount} req · {row.inputTokens + row.outputTokens} tok</span>
                  </div>
                ))}
              </div>
            </article>
          </section>
        )}

        {activeTab === 'logs' && (
          <section className="panelGrid">
            <article className="panel wide">
              <span className="eyebrow">Structured logs</span>
              <h3>Recent gateway activity</h3>
              <div className="list">
                {snapshot.logs.map((log, index) => (
                  <div key={`${log.timestamp}-${index}`} className="listRow">
                    <strong>{log.subsystem}</strong>
                    <span>{log.message}</span>
                  </div>
                ))}
              </div>
            </article>
          </section>
        )}

        {activeTab === 'settings' && (
          <section className="panelGrid">
            <article className="panel">
              <span className="eyebrow">Gateway</span>
              <h3>Runtime settings</h3>
              <div className="stack compact">
                <div className="statusRow"><strong>Host</strong><span>{snapshot.status.gateway.host}</span></div>
                <div className="statusRow"><strong>Port</strong><span>{snapshot.status.gateway.port}</span></div>
                <div className="statusRow"><strong>Mode</strong><span>{snapshot.status.gateway.mode}</span></div>
              </div>
            </article>
            <article className="panel">
              <span className="eyebrow">Skills</span>
              <h3>Installed runtime skills</h3>
              <div className="list">
                {snapshot.skills.slice(0, 10).map((skill) => (
                  <div key={skill.id} className="listRow">
                    <strong>{skill.name}</strong>
                    <span>{skill.enabled ? 'enabled' : 'disabled'} · {skill.version}</span>
                  </div>
                ))}
              </div>
            </article>
          </section>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
