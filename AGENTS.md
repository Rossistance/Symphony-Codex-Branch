# AGENTS.md

Codex reads this file before doing any work.

## What this file does
This file defines **repo behavior rules**.
It does **not** replace `docs/SOURCE_OF_TRUTH.md`, which remains the architecture and scope contract.

## Read order
1. `AGENTS.md`
2. `docs/SOURCE_OF_TRUTH.md`
3. `README.md`
4. `PLAN.md`
5. `Symphony_Assistant_Handoff_Aligned_to_Spec.md` and the long-form spec only as needed

## Execution rules
- Follow the **Codex execution contract** below as the primary execution checklist.
- Keep work aligned to `docs/SOURCE_OF_TRUTH.md`.
- Treat milestone completion as intermediate progress, not final completion.

## Codex execution contract
- Always read instruction files before acting, in this order:
  1. `AGENTS.md`
  2. `docs/SOURCE_OF_TRUTH.md`
  3. `README.md`
  4. `PLAN.md`
- Repo-local instructions override generic defaults unless a higher-level system/developer instruction conflicts.
- Build the project; do not stop at planning, proposals, or TODO lists unless the user explicitly requests planning-only.
- For large or multi-step work, update `PLAN.md` first, then execute against it.
- After meaningful changes, run available checks: install, typecheck, lint, tests, build, and startup/smoke checks.
- Do not claim completion unless the result is runnable within environment limits; if blocked, mark the exact missing dependency as `[externally blocked]`.
- Keep docs synchronized with implementation (`README.md`, `.env.example`, setup/startup/test commands, migration notes, known limitations).

## Completion contract
The task is incomplete until the repository contains a runnable implementation of all in-scope items:
- backend
- frontend
- adapters/providers
- gateways/APIs
- channels/connectors
- persistent storage and migrations
- tests
- docs
- `.env.example`
- install/startup scripts

## Blocker rule
Only mark something `[externally blocked]` when the exact missing dependency is outside this repository and outside the currently provided environment or credentials.

Anything solvable by code, config, tests, scripts, docs, or package wiring is not a blocker.

## Verification rules
After meaningful progress and before declaring completion, run the relevant checks that exist (see **Codex execution contract**):
- install
- typecheck
- lint
- tests
- build
- smoke/startup checks

Fix failures before moving on where possible.

## Documentation rules
Keep these current as implementation changes (see **Codex execution contract**):
- `README.md`
- `.env.example`
- setup and startup steps
- migration notes
- test commands
- known limitations

## Safety rules
- do not commit real secrets
- prefer coherent minimal diffs
- reuse repo patterns before inventing new ones
- keep changes on the intended branch unless explicitly told otherwise
