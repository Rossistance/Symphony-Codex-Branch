# PLAN — Symphony Assistant Dynamic Implementation

Status legend: `[pending]` `[in_progress]` `[done]` `[externally blocked]`

- Current milestone: Docs sync and verification closeout
- Last updated: 2026-03-16

## 0) Alignment and reset
**Status**: `[done]`
- [done] Re-read `AGENTS.md`, `docs/SOURCE_OF_TRUTH.md`, `README.md`, and `contracts/*`.
- [done] Verified the current repository is scaffold-level and `PLAN.md` was overstating completion.

## 1) Shared contracts and persistence foundation
**Status**: `[done]`
- [done] Replaced placeholder shared types with contract-aligned runtime DTOs and event shapes.
- [done] Expanded storage to run repository migrations and own conversations, messages, tasks, reminders, approvals, usage, logs, memory, and connector account state.
- [done] Upgraded config/bootstrap so local runtime state, credentials, and default config are created consistently.

## 2) Gateway and backend runtime completion
**Status**: `[done]`
- [done] Replaced chat/provider stubs with normalized provider adapters, usage capture, fallback behavior, and persisted conversation/message writes.
- [done] Implemented approvals, audit logging, SSE event streaming, and connector/channel state propagation.
- [done] Implemented WhatsApp adapter lifecycle with durable local session state and reminder delivery hooks.
- [done] Implemented Google Gmail and Google Calendar connector auth/account flows, local token persistence, sync/read surfaces, and approval-gated mutation paths.
- [done] Expanded gateway routes to cover status, config, conversations, logs, usage, skills, approvals, tasks, reminders, channels, connectors, and connector OAuth completion/list actions.

## 3) Dashboard MMP-grade integration
**Status**: `[done]`
- [done] Replaced the placeholder dashboard with a multi-surface operator UI for chat, status, tasks, reminders, approvals, connectors, channels, usage, logs, and settings.
- [done] Wired the dashboard to shared gateway APIs and SSE so metrics, activity, and connector/channel health update live.
- [done] Added richer operator affordances: provider/model badges, approval queues, connector actions, error states, and runtime diagnostics.

## 4) Docs, scripts, and tests
**Status**: `[done]`
- [done] Updated `.env.example`, `README.md`, and install/startup docs to match the new runtime behavior and credential requirements.
- [done] Added or expanded unit and integration coverage for storage, config loading, and gateway routes.
- [done] Added smoke coverage for the upgraded gateway startup and core dashboard-facing routes.

## 5) Verification
**Status**: `[done]` with one `[externally blocked]` item
- [externally blocked] Run `pnpm install`.
- [done] Run `pnpm typecheck`.
- [done] Run `pnpm lint`.
- [done] Run `pnpm test`.
- [done] Run `pnpm build`.
- [done] Run `pnpm smoke`.

## Blockers
- `pnpm install` fails in this environment during pnpm's internal package rename step with `ENOENT` under `.pnpm/@types+node.../node_modules/undici-types -> .ignored_undici-types`. This is an environment/package-manager failure outside the repository implementation.
