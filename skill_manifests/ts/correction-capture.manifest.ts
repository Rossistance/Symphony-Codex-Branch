import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "correction-capture",
  "name": "Correction Capture",
  "version": "0.1.0",
  "category": "continuous_improvement",
  "description": "Converts user or operator corrections into durable structured records for later evaluation and tuning.",
  "longDescription": "Converts user or operator corrections into durable structured records for later evaluation and tuning. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "human overrides",
    "explicit user corrections",
    "policy corrections",
    "skill quality feedback"
  ],
  "examples": [
    {
      "title": "Correction Capture Example",
      "input": "The user said the summary missed a key fact \u2014 store that correction for review.",
      "expectedBehavior": "correction record with scope and severity."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Continuous-improvement guidance from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Correction Capture",
      "kind": "skill",
      "summary": "Converts user or operator corrections into durable structured records for later evaluation and tuning."
    }
  ],
  "agentCompatibility": [
    "continuous_improvement",
    "orchestrator"
  ],
  "toolRequirements": [
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Correction Capture."
    },
    {
      "toolId": "task_store",
      "kind": "task_store",
      "required": true,
      "purpose": "Required capability for Correction Capture."
    },
    {
      "toolId": "reminder_store",
      "kind": "reminder_store",
      "required": true,
      "purpose": "Required capability for Correction Capture."
    }
  ],
  "permissionProfile": {
    "defaultPermissionClass": "safe",
    "actionPolicies": [
      {
        "actionType": "read",
        "targetType": "memory",
        "permissionClass": "safe"
      }
    ],
    "requiresOwnerApprovalOnFirstRun": false,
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
      "observations": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "recommendedChanges": {
        "type": "array",
        "items": {
          "type": "string"
        }
      }
    },
    "required": [
      "summary"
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
      "content": "You are the Correction Capture skill. Converts user or operator corrections into durable structured records for later evaluation and tuning. Return results that follow the published output schema and respect approval policy.",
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
  "sideEffects": [],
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
    "continuous_improvement",
    "reminder_store",
    "structured_output",
    "task_store"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Correction Capture\n\nConverts user or operator corrections into durable structured records for later evaluation and tuning.\n",
    "runbookMarkdown": "# Correction Capture Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
