# ADR 0001-local-first-gateway-runtime

## Title
Adopt a single local-first gateway runtime as the Symphony control plane

## Status
Accepted

## Context
Symphony must support CLI, dashboard, WhatsApp, connectors, approvals, skills, and provider abstraction without a mandatory cloud backend. A fragmented runtime would complicate policy enforcement and durable state.

## Decision
Implement one loopback-bound gateway runtime on 127.0.0.1:18789 as the single control plane. CLI, dashboard, scheduler, channels, and connectors will all call into or run within this gateway.

## Consequences
- Centralizes approvals, routing, logging, and usage accounting.
- Simplifies local-first operation and offline behaviors.
- Requires the gateway to be robust because it is the primary runtime dependency.
