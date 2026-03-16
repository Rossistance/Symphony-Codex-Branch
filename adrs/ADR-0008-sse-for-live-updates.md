# ADR 0008-sse-for-live-updates

## Title
Use SSE as the default dashboard live-update mechanism

## Status
Accepted

## Context
The dashboard mainly needs server-to-client event streaming for chat tokens, approval changes, channel state, reminder events, and usage updates.

## Decision
Use Server-Sent Events as the default live-update transport for MVP. Defer WebSockets unless bidirectional collaboration or higher-frequency interactions justify the extra complexity.

## Consequences
- Simpler than WebSockets for the main event pattern.
- Easy fit for local dashboard + gateway architecture.
- May need extension later for richer collaborative experiences.
