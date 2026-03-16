# Symphony Assistant Handoff — Corrected and Aligned to Spec

## Purpose

This document is the implementation handoff summary for Symphony Assistant.

It is intentionally shorter than the full spec and less behavioral than the model instruction files. Its role is to tell a coding agent or contractor **what the repository must become** and **which companion files own which decisions**.

## Companion file roles

- `docs/SOURCE_OF_TRUTH.md` — authoritative technical contract
- `README.md` — human onboarding and local run instructions
- `AGENTS.md` — Codex-facing behavior rules
- `CLAUDE.md` — Claude Code-facing behavior rules
- `PLAN.md` — live implementation plan
- `spec_1_symphony_assistant_mvp (4).md` — long-form rationale and scope background

## Implementation target

Build Symphony into a runnable local-first assistant platform with:

- one local gateway runtime
- one dashboard
- one CLI
- Anthropic and OpenAI provider adapters
- local SQLite + filesystem persistence
- skills/runtime/approvals/memory/tasks/reminders
- WhatsApp as the first real messaging channel
- Google Gmail + Google Calendar as the first real productivity connectors

## Repository boundaries

The repo should preserve clear split points for:

- apps: CLI, gateway, dashboard
- packages: approvals, channels, connectors, config, core, logging, memory, models, prompts, providers, shared-types, skills, storage, telemetry
- scripts: installation/bootstrap
- tests: unit, integration, e2e

## Delivery expectations

A finished implementation must include all of the following:
- backend
- frontend
- adapters/providers
- APIs/gateway routes
- channels/connectors
- storage and migrations
- tests
- docs
- `.env.example`
- install/startup scripts
- smoke checks

## What counts as incomplete

The repository is still incomplete if it only provides:
- a baseline gateway slice
- placeholder dashboard/CLI pages
- seed manifests without real runtime wiring
- unfinished connector/channel flows
- docs that only point to other docs instead of defining architecture

## Blocker policy

Only mark work `[externally blocked]` when the missing requirement cannot be satisfied from:
- repository changes
- available credentials
- available local environment
- configuration/scripts/docs

If the issue can be solved in code, config, tests, scripts, docs, or package wiring, it must be implemented.

## How to use this handoff

1. Read `AGENTS.md` or `CLAUDE.md` depending on the coding agent.
2. Read `docs/SOURCE_OF_TRUTH.md`.
3. Read `README.md`.
4. Create or update `PLAN.md`.
5. Implement milestone by milestone without stopping at intermediate summaries.
6. Verify with install, typecheck, lint, tests, build, and smoke/startup checks.

## Output expectation from the coding agent

When the coding agent stops, it should provide:
- completed milestones
- files changed
- commands run
- verification results
- exact remaining `[externally blocked]` items, if any
- exact local startup steps
