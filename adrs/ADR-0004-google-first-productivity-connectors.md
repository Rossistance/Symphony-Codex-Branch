# ADR 0004-google-first-productivity-connectors

## Title
Implement Google-first productivity connectors in MVP

## Status
Accepted

## Context
The product requires practical productivity value in MVP but cannot fully implement every office suite and collaboration platform at once.

## Decision
Fully implement Gmail and Google Calendar first. Stage Google Drive next in the same connector family. Treat Outlook, Dropbox, and Teams as follow-on adapters behind the same connector contracts.

## Consequences
- Creates a clear MVP boundary.
- Delivers immediate executive-assistant value.
- Requires connector abstractions to stay provider-neutral from the start.
