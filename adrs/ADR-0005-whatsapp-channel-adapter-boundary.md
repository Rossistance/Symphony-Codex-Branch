# ADR 0005-whatsapp-channel-adapter-boundary

## Title
Keep WhatsApp behind a replaceable channel adapter boundary

## Status
Accepted

## Context
WhatsApp is the fully implemented MVP channel, but the runtime must tolerate upstream instability and avoid coupling channel SDK details to business logic.

## Decision
Implement WhatsApp as a replaceable adapter package that only handles session lifecycle, identity normalization, and message translation. Approvals, memory, and routing remain outside the adapter.

## Consequences
- Reduces blast radius of SDK or platform changes.
- Preserves future ability to swap implementation or add channels.
- Adds one more abstraction layer to the initial codebase.
