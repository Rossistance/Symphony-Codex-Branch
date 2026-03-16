# Spec-aligned implementation deliverables

This file closes the biggest gap in the original handoff pack: the runtime surfaces and repo-level deliverables are now explicit.

## Surface deliverables required before MVP sign-off

1. Installer scripts
   - `scripts/install/install.sh`
   - `scripts/install/install.ps1`
   - bootstrap `~/.Symphony-Assistant/`
   - create config, SOUL.md, logs directory, and initial SQLite database

2. CLI
   - onboarding wizard
   - gateway `start`, `stop`, `status`, and `doctor`
   - WhatsApp `login`, `logout`
   - approvals inbox and resolve
   - skills install/list/enable/disable
   - config view/edit
   - logs and usage access

3. Gateway
   - `/health`, `/status`, `/config`, `/chat`, `/conversations`
   - `/channels/*`, `/skills/*`, `/pairing/approve`
   - `/logs`, `/usage`, `/events/stream`
   - `/tasks`, `/reminders`, `/approvals`, `/connectors`
   - loopback-only bind, port-conflict handling, foreground/background modes

4. Dashboard
   - tabs: chat, status, channels, skills, settings, logs, usage, tasks, reminders, approvals
   - SSE live updates
   - provider/model badges, tool activity, and clear error states

5. Built-in toolkit
   - web search
   - page fetch / extract
   - scoped filesystem read/write
   - file organizer
   - code helper
   - approval-gated shell runner
   - notes / memory editor
   - task manager
   - reminder manager
   - Gmail and Google Calendar tool surfaces

6. Connectors and channels
   - fully implemented WhatsApp login and session restore
   - Google OAuth desktop flow
   - Gmail bounded read, draft, send-with-approval
   - Google Calendar read, create, update/cancel Symphony-originated events

## Non-negotiable acceptance conditions

- No fake tool execution.
- No unrestricted interaction for unknown external identities.
- No provider-specific logic leaked into the core runtime.
- No missing audit trail for side effects.
- No claim of unsupported channels as fully implemented.
