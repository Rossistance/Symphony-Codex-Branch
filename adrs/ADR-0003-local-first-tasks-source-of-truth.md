# ADR 0003-local-first-tasks-source-of-truth

## Title
Make Symphony-local tasks and reminders the source of truth

## Status
Accepted

## Context
Tasks and reminders must work even when Google is disconnected and should not inherit the limitations of any one provider's data model.

## Decision
Persist tasks and reminders as first-class Symphony records locally. Sync to Google Calendar and other providers as linked external objects instead of treating those providers as the canonical store.

## Consequences
- Works offline and across future providers.
- Simplifies cross-surface behavior and WhatsApp reminder delivery.
- Requires conflict handling and sync-link bookkeeping.
