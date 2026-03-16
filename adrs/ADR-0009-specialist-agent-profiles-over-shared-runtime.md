# ADR 0009-specialist-agent-profiles-over-shared-runtime

## Title
Implement specialist agents as profiles over a shared runtime

## Status
Accepted

## Context
The catalog identifies ten agent roles, but building ten separate systems would create drift and duplicated logic.

## Decision
Implement agent roles as profiles over one shared runtime, with different allowed skills, model-role preferences, and output policies instead of fully separate stacks.

## Consequences
- Preserves reuse and governance consistency.
- Makes adding new profiles cheaper.
- Requires careful profile design to feel meaningfully distinct to users.
