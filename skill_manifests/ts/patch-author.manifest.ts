import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "patch-author",
  "name": "Patch Author",
  "version": "0.1.0",
  "category": "coding",
  "description": "Produces auditable diffs for file edits instead of loose prose recommendations.",
  "longDescription": "Produces auditable diffs for file edits instead of loose prose recommendations. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "targeted bug fixes",
    "code migrations",
    "renames",
    "mechanical refactors"
  ],
  "examples": [
    {
      "title": "Patch Author Example",
      "input": "Generate a patch that renames the config key and updates affected tests.",
      "expectedBehavior": "patch set, changed files, rollback hints."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Apply_patch capability from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Patch Author",
      "kind": "skill",
      "summary": "Produces auditable diffs for file edits instead of loose prose recommendations."
    }
  ],
  "agentCompatibility": [
    "coding",
    "orchestrator"
  ],
  "toolRequirements": [
    {
      "toolId": "apply_patch",
      "kind": "apply_patch",
      "required": true,
      "purpose": "Required capability for Patch Author."
    },
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Patch Author."
    },
    {
      "toolId": "filesystem",
      "kind": "filesystem",
      "required": true,
      "purpose": "Required capability for Patch Author."
    }
  ],
  "permissionProfile": {
    "defaultPermissionClass": "approval_required",
    "actionPolicies": [
      {
        "actionType": "read",
        "targetType": "task",
        "permissionClass": "safe"
      },
      {
        "actionType": "write",
        "targetType": "filesystem",
        "permissionClass": "approval_required"
      }
    ],
    "requiresOwnerApprovalOnFirstRun": true,
    "allowPreapprovalRules": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "request": {
        "type": "string",
        "description": "Natural-language task or instruction for the skill."
      },
      "context": {
        "type": "object",
        "description": "Optional structured context from the orchestrator or surface."
      },
      "constraints": {
        "type": "array",
        "items": {
          "type": "string"
        },
        "description": "Optional explicit limits or preferences."
      }
    },
    "required": [
      "request"
    ]
  },
  "outputSchema": {
    "type": "object",
    "properties": {
      "summary": {
        "type": "string"
      },
      "plannedActions": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "filesTouched": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "approvalNeeded": {
        "type": "boolean"
      }
    },
    "required": [
      "summary",
      "plannedActions"
    ]
  },
  "configSchema": {
    "type": "object",
    "properties": {
      "enabled": {
        "type": "boolean"
      }
    },
    "additionalProperties": true
  },
  "promptFragments": [
    {
      "role": "system",
      "content": "You are the Patch Author skill. Produces auditable diffs for file edits instead of loose prose recommendations. Return results that follow the published output schema and respect approval policy.",
      "priority": 80
    }
  ],
  "workflow": {
    "steps": [
      {
        "id": "validate-input",
        "type": "transform",
        "name": "Validate and normalize input",
        "outputKey": "normalizedInput",
        "onSuccess": "plan-or-retrieve"
      },
      {
        "id": "plan-or-retrieve",
        "type": "model",
        "name": "Plan task and gather context",
        "inputFrom": [
          "normalizedInput"
        ],
        "outputKey": "plan",
        "onSuccess": "execute-tools"
      },
      {
        "id": "execute-tools",
        "type": "tool",
        "name": "Execute required tools within policy",
        "inputFrom": [
          "plan"
        ],
        "outputKey": "toolResults",
        "onSuccess": "emit-result",
        "onFailure": "approval-or-fail"
      },
      {
        "id": "approval-or-fail",
        "type": "approval",
        "name": "Wait for required approval before side effects",
        "inputFrom": [
          "plan"
        ],
        "outputKey": "approvalResult",
        "onSuccess": "execute-tools"
      },
      {
        "id": "emit-result",
        "type": "emit_event",
        "name": "Persist output envelope and emit result",
        "inputFrom": [
          "toolResults"
        ],
        "outputKey": "result"
      }
    ],
    "timeoutMs": 120000,
    "retryPolicy": {
      "maxAttempts": 2,
      "backoffMs": 1000,
      "multiplier": 2
    }
  },
  "sideEffects": [
    {
      "type": "filesystem_write",
      "description": "May write or patch files in the local workspace."
    },
    {
      "type": "filesystem_write",
      "description": "May write or patch files in the local workspace."
    }
  ],
  "sourceGrounding": {
    "mode": "preferred",
    "minimumEvidenceCount": 0,
    "allowUnsourcedAnswer": true,
    "freshnessRequired": false
  },
  "installProvenance": {
    "sourceType": "builtin",
    "installedBy": "handoff-pack"
  },
  "vetting": {
    "status": "reviewed",
    "reviewedBy": "handoff-pack",
    "reviewedAt": "2026-03-10T15:00:00Z",
    "notes": "Expanded from foundation manifest to contractor-ready schema."
  },
  "enabledByDefault": true,
  "tags": [
    "coding",
    "apply_patch",
    "filesystem",
    "structured_output"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Patch Author\n\nProduces auditable diffs for file edits instead of loose prose recommendations.\n",
    "runbookMarkdown": "# Patch Author Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
