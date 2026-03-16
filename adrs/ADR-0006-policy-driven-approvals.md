# ADR 0006-policy-driven-approvals

## Title
Use policy-driven approvals for all risky or external side effects

## Status
Accepted

## Context
The system can write files, run shell commands, send email, mutate calendars, and drive browser flows. These capabilities need consistent control regardless of which surface or skill triggers them.

## Decision
Represent approvals and permissions as serializable policy data. Evaluate every risky action against actor, tool, connector, and channel policy before execution.

## Consequences
- Consistent safety model across agents and skills.
- Supports auditability and preapproval rules.
- Requires careful UX to avoid approval fatigue.
