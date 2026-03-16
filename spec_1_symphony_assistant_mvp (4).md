# Symphony Assistant MVP — Corrected Long-Form Spec

## 1. Intent

Symphony Assistant is a **local-first assistant platform** for one primary user in MVP, designed to coordinate AI providers, tools, local memory, tasks, reminders, channels, and productivity connectors behind a single gateway runtime.

The guiding product shape is:

- one local control plane
- multiple user surfaces
- replaceable adapters
- approvals around risky side effects
- durable local state
- reusable skills and agent profiles

This document is the long-form design brief. `docs/SOURCE_OF_TRUTH.md` is the shorter implementation contract.

## 2. Product stance

Symphony should **not** be built as only a chat frontend.

It should be built as:
- a local operations runtime
- a modular monolith first
- a gateway-centric architecture
- a local SQLite + filesystem state layer
- a system whose core semantics do not depend on Google, WhatsApp, Anthropic, or OpenAI object models

## 3. Required surfaces

MVP includes three user surfaces:
1. CLI
2. dashboard
3. channel adapters

All of them talk to a single local gateway runtime.

## 4. Architecture thesis

The MVP architecture is:

- one local gateway runtime
- one canonical local SQLite + filesystem state layer
- one normalized provider interface for Anthropic and OpenAI
- one fully implemented messaging channel first: WhatsApp
- one fully implemented productivity connector family first: Google Gmail + Google Calendar
- one local-first task/reminder subsystem
- one permissioned tool/skill runtime
- one dashboard and one CLI over the same gateway contract

This is the smallest honest architecture that still preserves extensibility toward future family/shared use.

## 5. Why local tasks and reminders are canonical

Local tasks/reminders should remain the source of truth because they:
- work offline
- remain useful when Google is disconnected
- avoid re-basing product semantics on provider-specific objects
- simplify approvals, audit, and cross-surface consistency
- allow future sync out to provider systems without surrendering core ownership

## 6. Monorepo implementation shape

Expected major shape:

```text
apps/
  cli/
  gateway/
  dashboard/
packages/
  approvals/
  channels/
    base/
    whatsapp/
  connectors/
    google-mail/
    google-calendar/
  config/
  core/
  logging/
  memory/
  models/
  prompts/
  providers/
    anthropic/
    openai/
  shared-types/
  skills/
    sdk/
    runtime/
    builtins/
  storage/
  telemetry/
scripts/
  install/
test/
  unit/
  integration/
  e2e/
```

## 7. Runtime components

### Gateway
Owns orchestration, policies, provider calls, tool execution, streaming, logging, usage capture, and connector scheduling.

### CLI
Local operator surface for install/setup/status/approval/log/task/chat flows.

### Dashboard
Browser operator surface with chat, status, settings, approvals, tasks, reminders, channels/connectors, usage, and logs.

### Storage
SQLite + filesystem. Durable local state. No vector DB required for MVP.

### Providers
Anthropic and OpenAI behind a normalized provider abstraction.

### Channels
WhatsApp behind a replaceable adapter boundary.

### Connectors
Google Gmail and Google Calendar first, with OAuth desktop flow.

### Skills runtime
Installable/versioned local skills with metadata, permissions, evidence expectations, and reusable workflow packaging.

## 8. Security model

The baseline security method is:
- bind gateway to loopback only by default
- redact credentials in logs and diagnostics
- store secrets outside main config where possible
- require approvals for shell, file write, browser automation, email send, and calendar mutation
- disable destructive file/shell behavior unless explicitly enabled
- durably record tool execution and approval decisions

## 9. Observability model

The system must provide:
- structured logs by subsystem
- rolling log files
- request correlation identifiers
- usage rollups by day/provider/model/role
- startup diagnostics and health checks

## 10. Memory model

The MVP memory stack is:

1. conversation history
2. durable user memory
3. assistant runtime state
4. full-text retrieval across local records

No vector store is required for MVP.

## 11. Tools, skills, and agents

### Tools
Atomic capabilities like web search, shell, file operations, Gmail access, Calendar access, browser automation, or transcription.

### Skills
Reusable packages that combine prompt instructions, tool access, policies, workflow logic, and output/evidence expectations.

### Agents
Runtime profiles that coordinate skills and tools toward a job type.

## 12. Agent profile lineup

The practical lineup is:

1. Orchestrator Agent
2. Research Agent
3. Knowledge Agent
4. Coding Agent
5. Data / Spreadsheet Agent
6. Executive Assistant Agent
7. Creative Media Agent
8. Safety / Governance Agent
9. Product / App Agent
10. Continuous Improvement Agent

## 13. First-wave skill categories

High-priority skills should cover:
- orchestration and approval flow
- research and source-backed summarization
- knowledge retrieval and digesting
- code build/test/patch/refactor workflows
- spreadsheet/data cleanup
- inbox triage and schedule prep
- drive/file organization
- UI automation and QA journeys
- transcription and narration
- safety vetting and prompt-risk screening
- correction capture and workflow evaluation

## 14. API shape

The gateway must expose enough surface for CLI and dashboard to share the same backend contract.

Baseline endpoints include:
- health
- status
- config
- logs
- usage
- conversations
- chat
- skills list/install
- approvals list/resolve
- tasks CRUD
- reminders CRUD
- channel session/status/login
- connector OAuth/account routes
- SSE live events

## 15. Definition of complete MVP

The MVP is complete only when the repository contains:
- runnable gateway
- runnable dashboard
- runnable CLI
- provider adapters
- WhatsApp channel boundary with usable login/session flow
- Google Gmail + Calendar connector flows
- persistent storage and migrations
- tasks/reminders/approvals/memory
- tests
- docs
- env examples
- install/startup scripts

Anything less is an intermediate milestone, not completion.

## 16. Document roles

- `docs/SOURCE_OF_TRUTH.md` = implementation contract
- `README.md` = human onboarding
- `AGENTS.md` = Codex behavior rules
- `CLAUDE.md` = Claude Code behavior rules
- `PLAN.md` = live execution plan
- `Symphony_Assistant_Handoff_Aligned_to_Spec.md` = concise handoff summary

This separation is intentional so the repo has one architecture contract, one human onboarding document, and short model-specific instruction files.
