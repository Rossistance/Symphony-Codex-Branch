import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "build-test-runner",
  "name": "Build/Test Runner",
  "version": "0.1.0",
  "category": "coding",
  "description": "Runs project build and test commands, captures outputs, and summarizes failures or regressions.",
  "longDescription": "Runs project build and test commands, captures outputs, and summarizes failures or regressions. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "CI triage",
    "local validation",
    "bug reproduction",
    "contractor verification loops"
  ],
  "examples": [
    {
      "title": "Build/Test Runner Example",
      "input": "Run tests, summarize failures, and identify the most likely broken module.",
      "expectedBehavior": "command run log summary, failures, suggested next actions."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Coding-agent shell workflow pattern from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Build/Test Runner",
      "kind": "skill",
      "summary": "Runs project build and test commands, captures outputs, and summarizes failures or regressions."
    }
  ],
  "agentCompatibility": [
    "coding",
    "orchestrator"
  ],
  "toolRequirements": [
    {
      "toolId": "shell",
      "kind": "shell",
      "required": true,
      "purpose": "Required capability for Build/Test Runner."
    },
    {
      "toolId": "local_shell",
      "kind": "local_shell",
      "required": true,
      "purpose": "Required capability for Build/Test Runner."
    },
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Build/Test Runner."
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
        "actionType": "execute",
        "targetType": "shell",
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
      "content": "You are the Build/Test Runner skill. Runs project build and test commands, captures outputs, and summarizes failures or regressions. Return results that follow the published output schema and respect approval policy.",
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
      "type": "shell_execution",
      "description": "Runs shell or local shell commands."
    },
    {
      "type": "shell_execution",
      "description": "Runs shell or local shell commands."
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
    "local_shell",
    "shell",
    "structured_output"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Build/Test Runner\n\nRuns project build and test commands, captures outputs, and summarizes failures or regressions.\n",
    "runbookMarkdown": "# Build/Test Runner Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
