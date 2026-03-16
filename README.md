# Symphony Assistant

Symphony Assistant is a local-first AI operations runtime with one loopback gateway and three operator surfaces: CLI, a React dashboard, and a replaceable WhatsApp channel boundary. The current implementation includes an MMP-grade dashboard command center, live provider adapters, Google productivity connectors, approvals, persistent local state, and SSE-driven runtime telemetry.

## Implemented surfaces
- Fastify gateway with chat, status, approvals, tasks, reminders, connector, channel, usage, log, skill, and snapshot routes
- React + Vite dashboard with command, tasks, approvals, connectors, usage, logs, and settings views plus live activity feed
- CLI operator commands for status, chat, approvals, tasks, logs, usage, connectors, conversations, WhatsApp pairing, and runtime doctor checks
- OpenAI and Anthropic adapters with live API mode when keys are present and deterministic local fallback mode when they are not
- Gmail and Google Calendar connectors with desktop OAuth, local credential persistence, read/sync surfaces, and approval-gated mutations
- Simulated WhatsApp adapter with durable local session state, pairing flow, inbound/outbound persistence, and reminder delivery hooks
- SQLite-backed storage with migrations `0001` through `0006`, built-in skill registry, structured logs, and usage rollups

## Prerequisites
- Node.js 22+
- pnpm 9+

## Install
Preferred:

```bash
./scripts/install/install.sh
```

Windows PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install\install.ps1
```

Both install scripts run `pnpm install`, `pnpm build`, and `pnpm smoke`. The smoke step boots the gateway runtime once, applies migrations, and bootstraps `~/.Symphony-Assistant/`.

Manual equivalent:

```bash
pnpm install
pnpm build
pnpm smoke
```

## Environment
Copy `.env.example` to `.env` before starting the gateway.

- Leave `OPENAI_API_KEY` and `ANTHROPIC_API_KEY` empty to keep provider calls in local fallback mode.
- Leave `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` empty to keep Gmail and Google Calendar in simulated local mode.
- `VITE_GATEWAY_URL` controls which gateway the dashboard talks to and defaults to `http://127.0.0.1:18789`.
- `SYMPHONY_ENABLE_DESTRUCTIVE_TOOLS` stays `false` by default.

## Quick start
1. Start the gateway:

```bash
pnpm dev:gateway
```

2. Start the dashboard:

```bash
pnpm dev:dashboard
```

3. Run CLI commands from another shell:

```bash
node --import tsx apps/cli/src/index.ts status
node --import tsx apps/cli/src/index.ts chat "summarize the current runtime state"
node --import tsx apps/cli/src/index.ts doctor
```

## Runtime behavior
- Gateway defaults to `127.0.0.1:18789`.
- Dashboard tabs expose command, tasks, approvals, connectors, usage, logs, and settings views backed by `/dashboard/snapshot` and `/events/stream`.
- Gmail sends and Calendar create/update/cancel actions queue an approval first, then auto-execute after approval resolution.
- Gmail and Calendar use live Google OAuth when credentials are configured and simulated local accounts when they are not.
- WhatsApp currently runs through a simulated session boundary with local pairing, message persistence, and reminder delivery support.

## Verification commands
- `pnpm typecheck`
- `pnpm lint`
- `pnpm test`
- `pnpm build`
- `pnpm smoke`

## Runtime layout
On first boot Symphony creates:
- `~/.Symphony-Assistant/Symphony-Assistant.json`
- `~/.Symphony-Assistant/credentials/google`
- `~/.Symphony-Assistant/workspace/SOUL.md`
- `~/.Symphony-Assistant/logs/gateway.log`
- `~/.Symphony-Assistant/data/main.db`
- `~/.Symphony-Assistant/channels/whatsapp/session.json`
- `~/.Symphony-Assistant/skills`

## Gateway API summary
- Core: `GET /health`, `GET /status`, `GET /config`, `GET /logs`, `GET /usage`, `GET /dashboard/snapshot`
- Conversations: `GET /conversations`, `GET /conversations/:id/messages`, `POST /chat`
- Skills: `GET /skills`, `POST /skills/install`, `POST /skills/:id/enabled`
- Approvals: `GET /approvals`, `POST /approvals/:id/resolve`
- Tasks and reminders: `GET /tasks`, `POST /tasks`, `PATCH /tasks/:id`, `GET /reminders`, `POST /reminders`, `PATCH /reminders/:id`
- Channels: `GET /channels`, `GET /channels/whatsapp`, `POST /channels/whatsapp/login`, `POST /channels/whatsapp/confirm`, `POST /channels/whatsapp/logout`, `POST /channels/whatsapp/send`, `POST /channels/whatsapp/inbound`
- Connectors: `GET /connectors`, Google OAuth start/complete routes, Gmail message/draft/send/sync routes, Google Calendar event/sync routes
- Live updates: `GET /events`, `GET /events/stream`

## Known limitations
- The WhatsApp adapter is fully wired into the runtime boundary but currently uses a simulated local transport instead of a real device-backed session.
- The CLI is an operator surface over the gateway and does not yet implement a long-running gateway supervisor or onboarding wizard.
- Live Gmail, Google Calendar, OpenAI, and Anthropic behavior depends on valid credentials and outbound network access; without them the repo intentionally falls back to simulated or local synthesis modes.
