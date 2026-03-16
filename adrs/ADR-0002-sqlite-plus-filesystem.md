# ADR 0002-sqlite-plus-filesystem

## Title
Use SQLite plus filesystem storage as the primary persistence model

## Status
Accepted

## Context
The product needs durable local state, conversation history, skill metadata, approvals, reminders, and connector tokens, but should remain simple to install and backup.

## Decision
Store relational and searchable state in SQLite. Store credentials, sessions, logs, generated artifacts, and skill bundles on the filesystem under ~/.Symphony-Assistant.

## Consequences
- Easy local install and backup.
- Strong fit for single-user v1.
- Requires disciplined repository patterns and migration rules to avoid ad hoc file/database writes.
