# Alignment summary

This pack is the Choice A rewrite: the handoff is aligned upward to the Symphony Assistant MVP spec.

## Upgrades made

1. The spec is treated as the sole source of truth for runtime surfaces.
2. The original foundation artifacts are preserved rather than replaced.
3. The handoff now includes explicit operational-surface deliverables for installer, CLI, gateway, dashboard, channel, and connector work.
4. The skill manifest contract now matches the richer contractor-ready schema.
5. The `meta` runtime profile mismatch is removed from the canonical `AgentProfileId` set.
6. Package ownership and backlog clarity are added so contractors can build without reverse-engineering intent.

## What remains intentionally unchanged

- The five SQL migrations are preserved.
- The ten ADRs are preserved.
- The first-wave 28-skill lineup is preserved.
- The original workbook remains untouched; a new aligned CSV adds the missing work instead of mutating historical planning.
