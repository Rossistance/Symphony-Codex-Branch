# Acceptance matrix

| Spec area | Required outcome | Hand-off artifact in this aligned pack |
|---|---|---|
| Installer / CLI / Dashboard | All three local surfaces are explicit deliverables | `contracts/implementation-deliverables.md`, `contracts/gateway-api.ts`, `contracts/repo-ownership.md` |
| Gateway runtime | Loopback API, SSE, usage, logs, tasks, reminders, approvals, connectors | `contracts/gateway-api.ts`, preserved migrations, preserved ADRs |
| Skill registry | Versioned, installable, vetted, permissioned, evidence-grounded | expanded `skill_manifests/json/*`, expanded `skill_manifests/ts/*`, `contracts/shared-types.ts` |
| Agent profiles | Ten runtime profiles over one shared gateway | `contracts/agent-profiles.ts` |
| Tool descriptors | Typed contracts for exposed tools | `contracts/tool-catalog.ts` |
| Connector lifecycle | OAuth desktop auth and connector account contracts | `contracts/shared-types.ts`, `contracts/gateway-api.ts` |
| Runtime packaging | Monorepo package ownership and boundaries | `contracts/repo-ownership.md` |
| Backlog clarity | Sprintable work without hidden assumptions | `board/Symphony_Contractor_Sprint_Backlog_Aligned.csv` |
