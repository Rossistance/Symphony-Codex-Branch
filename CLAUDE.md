# CLAUDE.md

Persistent instructions for Claude Code working on the Symphony Assistant repository.

## What is Symphony Assistant

A local-first personal AI assistant runtime. One loopback gateway serves three user surfaces (CLI, browser dashboard, WhatsApp channel) and coordinates provider calls, tool execution, approvals, memory, tasks, connectors, and skill dispatch. Not a thin chat UI — a local operations runtime with replaceable adapters.

## Authority

`docs/SOURCE_OF_TRUTH.md` is the authoritative architecture and delivery contract.
When any file disagrees with SOURCE_OF_TRUTH, SOURCE_OF_TRUTH wins.

## Read order

1. This file (quick context + rules)
2. `PLAN.md` (execution runbook — what to build next)
3. `docs/SOURCE_OF_TRUTH.md` (full architecture contract, read sections as needed)
4. `contracts/` files only when implementing the relevant subsystem

## Technology stack

| Concern | Choice |
|---|---|
| Monorepo | pnpm workspaces |
| Language | TypeScript, strict mode |
| Node | 22+ minimum, target 24 |
| Gateway | Fastify |
| Dashboard | React + Vite |
| Validation | Zod (all external input, config, env vars) |
| Database | SQLite via built-in `node:sqlite` and a typed query layer |
| ORM / query | Typed SQL access layer |
| Live updates | Server-Sent Events (no WebSocket for MVP) |
| Testing | Vitest plus Node test runner where `node:sqlite` integration is required |
| Linting | ESLint + Prettier |
| Package IDs | `@symphony-assistant/<name>` |

## Repository status

The repo now contains the implemented local runtime surfaces plus the specification artifacts. Current implementation includes:

- `apps/gateway` — Fastify loopback gateway with chat, approvals, connectors, channels, logs, usage, and SSE
- `apps/dashboard` — React operator dashboard with live snapshot + event feed integration
- `apps/cli` — local operator CLI for status, chat, approvals, logs, usage, connectors, conversations, and WhatsApp pairing
- `packages/` — runtime packages for config, storage, providers, core orchestration, skills, channels, connectors, telemetry, logging, and shared types
- `migrations/0001-0006` — SQL migrations covering core state, channels/approvals, skills, tasks/reminders/connectors, evidence, and OAuth flows
- `skill_manifests/` — built-in skill manifests loaded into the runtime registry
- `contracts/` and `docs/SOURCE_OF_TRUTH.md` — scope and architecture contracts that remain authoritative

## Monorepo structure (target)

```text
apps/
  cli/               # Commander-based CLI
  gateway/           # Fastify HTTP server
  dashboard/         # React + Vite SPA
packages/
  approvals/         # Policy engine + approval lifecycle
  channels/base/     # Channel adapter contracts
  channels/whatsapp/ # whatsapp-web.js adapter
  connectors/google-mail/
  connectors/google-calendar/
  config/            # Home dir bootstrap, config load, credential paths
  core/              # Orchestrator, event bus, prompt composition, scheduler
  logging/           # Structured logs, rolling files, correlation IDs
  memory/            # Conversation persistence, durable memory, FTS
  models/            # Model-role mapping, provider/model descriptors
  prompts/           # System prompt pack, skill prompt fragments
  providers/anthropic/
  providers/openai/
  shared-types/      # Canonical DTOs, enums, route payloads (from contracts/)
  skills/sdk/        # Manifest validation, authoring utilities
  skills/runtime/    # Skill loader, workflow execution, audit
  skills/builtins/   # First-wave built-in skills
  storage/           # Drizzle schema, migrations, query layer, all stores
  telemetry/         # Usage rollups, eval logging, correction capture
scripts/
  install/           # install.sh, install.ps1
test/
  unit/
  integration/
  e2e/
```

3 apps + 18 packages. Every package gets its own `package.json`, `tsconfig.json`, and `src/index.ts` entry point.

## Coding conventions

- **Exports**: each package exposes a public API through `src/index.ts`. No deep imports between packages.
- **Validation**: validate all external input (HTTP bodies, config files, env vars) with Zod. Derive TypeScript types from Zod schemas where possible.
- **Errors**: use typed error classes, not thrown strings. Gateway returns structured JSON error responses.
- **IDs**: use `crypto.randomUUID()` for all entity IDs.
- **Dates**: store as ISO 8601 strings in SQLite. Use `Date` objects in runtime code.
- **Config**: load from `~/.Symphony-Assistant/Symphony-Assistant.json` validated by Zod. Env vars override config file values.
- **Logging**: use the `packages/logging` structured logger, not `console.log`.
- **No provider leakage**: core runtime must never import directly from `openai` or `@anthropic-ai/sdk`. All provider access goes through the normalized interface in `packages/providers/`.
- **Approval gating**: any tool with `permissionClass: "approval_required"` must go through the approvals subsystem before execution.

## Testing expectations

- Unit tests for: validation schemas, policy logic, provider normalization, storage queries, config loading.
- Integration tests for: gateway route handlers, provider adapters (mocked HTTP), storage round-trips.
- E2E tests for: CLI commands against running gateway, dashboard API calls.
- Use Vitest where practical and Node's built-in test runner where `node:sqlite` compatibility is needed. Co-locate unit tests as `*.test.ts` next to source, or place in `test/` directories.
- Minimum: every package with logic must have at least one test file.

## Verification commands

After meaningful progress and before stopping, run:

```bash
pnpm install          # clean install
pnpm typecheck        # tsc --noEmit across workspace
pnpm lint             # ESLint
pnpm test             # workspace tests
pnpm smoke            # gateway startup/snapshot smoke
pnpm build            # production build all packages + apps
```

Fix failures before moving on.

## Core behavior

- Build the project. Do not stop at planning.
- Use `PLAN.md` as the live execution runbook. Update status markers as work completes.
- Continue across milestones until all in-scope work is complete or truly `[externally blocked]`.
- Do not treat a single milestone as final completion.

## Completion contract

The repository is not done until it contains a runnable implementation of:
- Gateway with all API endpoints from `contracts/gateway-api.ts`
- CLI with all commands from `contracts/implementation-deliverables.md`
- Dashboard with all tabs from `contracts/implementation-deliverables.md`
- Both provider adapters (Anthropic + OpenAI)
- WhatsApp channel adapter
- Google Mail + Google Calendar connectors
- SQLite storage with all 6 migrations applied
- Skill registry with built-in skills loadable
- Approvals subsystem enforcing policy
- Tests passing, docs current, `.env.example` present, install/run scripts working

## Blocker policy

Only use `[externally blocked]` for a real dependency outside the repo and outside the currently provided credentials or environment. Anything fixable in code, config, tests, scripts, docs, or package wiring must be fixed, not reported as a blocker.

## Documentation

Keep current as you work: `README.md`, `.env.example`, setup/startup steps, migration notes, test commands.

## Security

- Do not commit real secrets. Use `.env.example` with documented placeholders.
- Gateway binds to `127.0.0.1` only by default.
- Redact credentials in logs and diagnostics.
