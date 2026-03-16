# Package ownership and implementation scope

This file upgrades the original handoff into an implementation-complete package map so contractors can split work without ambiguity.

## Applications

### `apps/cli`
Owns installer-facing commands, onboarding, gateway lifecycle control, WhatsApp login, pairing approval, skill installation, logs, config editing, and machine-readable command output for automation.

### `apps/gateway`
Owns the loopback HTTP API on `127.0.0.1:18789`, chat orchestration, approvals, memory, task/reminder scheduling, connector coordination, and event streaming.

### `apps/dashboard`
Owns the browser control surface for chat, status, channels, skills, settings, logs, usage, tasks, reminders, approvals, and connector state.

## Packages

### `packages/approvals`
Identity approval rules, tool-gate decisions, pending approval records, preapproval rules, and execution resume logic.

### `packages/channels/base`
Common channel adapter contracts, message normalization, identity normalization, and channel health.

### `packages/channels/whatsapp`
`whatsapp-web.js` adapter, terminal QR rendering, session persistence, inbound/outbound messaging, and health diagnostics.

### `packages/channels/google-mail`
Channel-adjacent Gmail execution helpers used by executive-assistant skills. Keep channel semantics out of connector auth.

### `packages/channels/google-calendar`
Channel-adjacent calendar execution helpers used by executive-assistant skills. Keep scheduling semantics out of connector auth.

### `packages/connectors`
OAuth desktop flow orchestration, connector account lifecycle, sync cursors, and cross-connector abstractions.

### `packages/config`
Home directory bootstrap, config load/save, credential file paths, redaction helpers, SOUL.md bootstrap, and filesystem permission tightening.

### `packages/core`
Execution context, orchestrator routing, prompt composition, event bus, grounded answer envelope, and scheduler.

### `packages/logging`
Structured logs, rolling file sinks, subsystem categorization, correlation ids, and log redaction.

### `packages/memory`
Conversation persistence helpers, durable memory CRUD, FTS retrieval, and memory compaction support.

### `packages/models`
Model-role mapping, fallback policy, provider/model descriptors, and cost metadata.

### `packages/prompts`
System prompt pack, runtime policy prompts, skill prompt fragments, and evaluation prompts.

### `packages/providers/anthropic`
Anthropic provider adapter implementation.

### `packages/providers/openai`
OpenAI provider adapter implementation.

### `packages/shared-types`
Canonical DTOs, enums, event envelopes, route payloads, and registry contracts.

### `packages/skills/sdk`
Skill manifest schema validation, install provenance, vetting helpers, and authoring utilities.

### `packages/skills/runtime`
Skill loader, dependency checks, permission resolution, workflow execution, and audit emission.

### `packages/skills/builtins`
First-wave built-in skills from the handoff pack, expanded to the contractor-ready manifest schema.

### `packages/storage`
SQLite migrations, query layer, task/reminder stores, approval stores, usage rollups, and connector event persistence.

### `packages/telemetry`
Usage rollups, evaluation logging, correction capture, and workflow scoring outputs.

## Tests

### `test/unit`
Contracts, validation, route schemas, policy logic, and provider normalization.

### `test/integration`
Gateway routes, provider adapters, connector auth flows, scheduler behavior, and storage integration.

### `test/e2e`
Install/onboard/start gateway/open dashboard/connect WhatsApp/first message flow, plus connector login and approval-gated side effects using mocks where needed.
