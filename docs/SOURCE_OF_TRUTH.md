# Symphony Assistant — Source of Truth

## 1. Purpose of this file

This file is the authoritative technical and delivery contract for the Symphony Assistant MVP repository.

Use it for:
- product scope
- architecture
- runtime surfaces
- package boundaries
- storage model
- connector and channel scope
- API expectations
- verification requirements
- definition of done

Do **not** use this file as a pointer-only index. It must stay self-contained enough that an implementation agent can build from it without guessing the core system shape.

## 2. Document precedence

When documents disagree, use this order:

1. `docs/SOURCE_OF_TRUTH.md`
2. `PLAN.md`
3. `README.md`
4. `Symphony_Assistant_Handoff_Aligned_to_Spec.md`
5. `spec_1_symphony_assistant_mvp (4).md`

Instruction files such as `AGENTS.md` and `CLAUDE.md` govern agent behavior, but they do **not** replace this architecture contract.

## 3. Product definition

Symphony Assistant is a **local-first personal AI assistant runtime** with three first-class user surfaces:

1. CLI
2. local browser dashboard
3. channel adapters

All three surfaces talk to **one local gateway runtime** bound to loopback by default. The gateway owns:
- orchestration
- approvals
- provider calls
- tool execution
- memory loading
- storage writes
- connector scheduling
- logs and usage accounting

This is not a thin chat UI. It is a local operations runtime with multiple user surfaces and replaceable adapters.

## 4. MVP scope

The MVP must deliver all of the following:

### Required runtime surfaces
- `apps/cli`
- `apps/gateway`
- `apps/dashboard`

### Required persistence
- local SQLite database
- local filesystem workspace under `~/.Symphony-Assistant/`

### Required providers
- Anthropic provider adapter
- OpenAI provider adapter
- normalized provider interface above both

### Required channels/connectors
- one fully implemented messaging channel: WhatsApp
- one fully implemented productivity connector family first: Google Gmail + Google Calendar

### Required local subsystems
- local-first tasks and reminders
- approvals system
- durable conversation history
- durable memory entries
- skill registry
- logs and usage rollups

### Required delivery quality
- runnable startup path
- tests
- docs
- `.env.example` files
- install/run scripts
- smoke checks

## 5. Explicit non-goals for MVP

These are out of scope unless later phases add them:
- multi-user tenancy
- remote hosted gateway by default
- production cloud deployment as a prerequisite for local use
- enterprise auth / RBAC
- vector database as a hard dependency
- full family/shared semantics
- Outlook-first productivity support
- mobile app shells as MVP blockers

## 6. Implementation baseline

These are the expected implementation choices unless the repo already contains an equivalent that preserves the same contract:

- monorepo: `pnpm` workspace
- language: TypeScript on Node.js
- Node baseline: compatible with Node 22+, target active development on Node 24
- gateway framework: Fastify
- dashboard: React + Vite
- validation: Zod
- local database: SQLite
- SQLite access: `better-sqlite3` with Drizzle ORM or an equivalent typed access layer
- live updates: Server-Sent Events first, WebSocket only if later required

## 7. Repository contract

The repository should preserve these major boundaries:

```text
symphony-assistant/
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

Equivalent implementation detail is acceptable, but these ownership boundaries must remain recognizable.

## 8. Architecture summary

### 8.1 Core runtime
The gateway is the operational heart of the system. Every user request from dashboard, CLI, or WhatsApp ultimately resolves through:

1. identity + source resolution
2. approval policy resolution
3. memory/context loading
4. provider/tool/skill orchestration
5. storage and audit writes
6. response streaming or final response return

### 8.2 Data flow
The canonical interaction shape is:

- dashboard or CLI sends a request to the gateway
- gateway resolves actor and policy
- gateway loads recent conversation + durable memory
- gateway calls provider or skill runtime
- provider may trigger tool execution
- tool results are logged and persisted
- gateway stores messages and usage
- gateway returns streamed or final response

### 8.3 State ownership
The source of truth for product state is local Symphony storage, not any external provider object model.

This applies especially to:
- tasks
- reminders
- approvals
- memory
- skill installation state
- conversation logs

Google sync is an adapter concern, not the canonical task model.

## 9. Local filesystem contract

The local runtime must be able to create and use:

```text
~/.Symphony-Assistant/
  Symphony-Assistant.json
  credentials/
    anthropic.json
    openai.json
    google/
      <account-id>.json
  workspace/
    SOUL.md
  logs/
  data/
    main.db
  channels/
    whatsapp/
  skills/
```

Equivalent file naming is acceptable if the same functional separation exists.

## 10. Storage contract

At minimum, the data model must support:

### Core state
- app config
- provider accounts
- model role mappings
- conversations
- messages
- memory entries

### Identity and channels
- identities
- channel sessions
- identity approvals

### Skills and tools
- skills registry
- skill installs
- tool execution audit
- approval requests and resolutions

### Productivity and follow-up
- tasks
- reminders
- connector accounts
- connector sync state

### Continuous improvement
- evidence records
- corrections
- eval / workflow review state

No vector database is required for MVP. SQLite full-text search is sufficient.

## 11. Tool, skill, and agent model

Symphony must preserve these distinctions:

### Tools
Atomic capabilities such as:
- web search
- shell
- file read/write
- Gmail access
- Calendar access
- browser automation
- transcription
- image generation

### Skills
Reusable packages that combine:
- prompt instructions
- tool exposure
- input/output expectations
- policy
- workflow logic
- evidence expectations

### Agents
Higher-level runtime profiles that coordinate one or more skills toward a job type.

## 12. Required agent profiles

The integrated lineup for MVP planning is:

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

These are runtime profiles over the same gateway, not ten independent applications.

## 13. First-wave skill families

The first-wave built-ins should cover at least these families:

- task routing and workflow state
- research and source-backed summarization
- knowledge retrieval and digest writing
- build / test / patch / refactor workflows
- spreadsheet/data cleanup
- inbox triage and schedule coordination
- drive/file organization
- UI automation and QA journeys
- media/transcription/narration
- safety vetting and prompt risk screening
- correction capture and workflow evaluation

## 14. Required API surfaces

The gateway must expose enough HTTP surface for the CLI and dashboard to operate against the same backend.

### Required baseline endpoints
- `GET /health`
- `GET /status`
- `GET /config`
- `GET /logs`
- `GET /usage`
- `GET /conversations`
- `POST /chat`
- `GET /skills`
- `POST /skills/install`
- `GET /approvals`
- `POST /approvals/:id/resolve`
- `GET /tasks`
- `POST /tasks`
- `PATCH /tasks/:id`
- `GET /reminders`
- `POST /reminders`
- `GET /channels`
- `POST /channels/whatsapp/login`
- OAuth/account endpoints for Google Gmail + Calendar
- live updates endpoint (SSE)

Equivalent route naming is acceptable only if CLI and dashboard remain fully wired to the same contract.

## 15. Required user surfaces

### 15.1 CLI
The CLI must be able to:
- perform install/setup
- start the gateway
- inspect status
- send chat requests
- manage approvals
- inspect logs
- initiate pairing/onboarding flows

### 15.2 Dashboard
The dashboard must provide operator-facing pages or tabs for:
- chat
- tasks
- reminders
- approvals
- skills
- channels/connectors
- logs
- usage
- settings/status

### 15.3 WhatsApp channel
The WhatsApp adapter must be behind a replaceable boundary and support:
- local login / pairing flow
- session health
- inbound message handling
- outbound reminder or notification delivery

## 16. Provider contract

Anthropic and OpenAI adapters must sit behind a normalized provider interface.

At minimum the runtime must support:
- role-based model mapping
- usage capture
- structured output use where correctness matters
- retry/fallback policy where configured
- tool-call integration through the shared runtime

## 17. Security and approvals

The system must:

- bind the gateway to loopback by default
- keep secrets outside ordinary config where possible
- redact credentials in logs and diagnostics
- require approvals for shell, file write, browser automation, email send, and calendar mutation
- keep destructive shell/file operations disabled unless explicitly allowed
- durably record every tool execution and approval decision

## 18. Observability

The runtime must provide:

- structured logs by subsystem
- rolling log files
- request correlation identifiers
- usage rollups by provider/model/role
- explicit startup diagnostics and health checks

## 19. Build and verification contract

Before the implementation is considered complete, the repository must provide working equivalents of:

- `pnpm install`
- typecheck
- lint
- tests
- build
- smoke/startup checks
- startup instructions in `README.md`

If a required command is missing, the implementation is incomplete.

## 20. Definition of done

The task is complete only when all in-scope deliverables are implemented and verified:

- backend
- frontend
- adapters/providers
- gateways/APIs
- channels/connectors
- persistent storage and migrations
- tests
- docs
- `.env.example`
- startup/install scripts

Milestone completion is **not** final completion.

## 21. External blocker rule

A requirement may be marked `[externally blocked]` only when the exact missing dependency is outside the repository and outside the currently provided credentials/environment.

Anything solvable by:
- code
- config
- tests
- scripts
- docs
- package wiring
- local runtime behavior

is **not** a blocker and must be implemented.

## 22. Role of other files

- `README.md` = human onboarding and run instructions
- `AGENTS.md` = Codex-facing repo behavior rules
- `CLAUDE.md` = Claude Code-facing repo behavior rules
- `docs/AGENT_START_HERE.md` = short orientation only
- `PLAN.md` = live execution plan
- `Symphony_Assistant_Handoff_Aligned_to_Spec.md` = implementation handoff summary
- `spec_1_symphony_assistant_mvp (4).md` = long-form product/spec rationale

If those files disagree on architecture or scope, this file wins.
