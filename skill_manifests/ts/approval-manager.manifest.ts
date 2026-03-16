import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "approval-manager",
  "name": "Approval Manager",
  "version": "0.1.0",
  "category": "orchestration",
  "description": "Converts risky or state-changing actions into approval requests and resumes execution after approval.",
  "longDescription": "Converts risky or state-changing actions into approval requests and resumes execution after approval. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "email send approval",
    "shell execution approval",
    "browser action approval",
    "first-run connector auth approval"
  ],
  "examples": [
    {
      "title": "Approval Manager Example",
      "input": "Draft the email, pause, and ask the owner to approve send.",
      "expectedBehavior": "approval request summary and resumable workflow token."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Governance and approval management pattern from the catalog and brief."
    }
  ],
  "analogs": [
    {
      "name": "Approval Manager",
      "kind": "skill",
      "summary": "Converts risky or state-changing actions into approval requests and resumes execution after approval."
    }
  ],
  "agentCompatibility": [
    "orchestrator",
    "safety_governance",
    "executive_assistant",
    "coding",
    "browser_ui"
  ],
  "toolRequirements": [
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Approval Manager."
    },
    {
      "toolId": "skill_runtime",
      "kind": "skill_runtime",
      "required": true,
      "purpose": "Required capability for Approval Manager."
    }
  ],
  "permissionProfile": {
    "defaultPermissionClass": "safe",
    "actionPolicies": [
      {
        "actionType": "read",
        "targetType": "task",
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
      "steps": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "agentProfile": {
              "type": "string"
            },
            "requiredSkills": {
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
            "id",
            "name"
          ]
        }
      },
      "evidenceExpectation": {
        "type": "string"
      }
    },
    "required": [
      "summary",
      "steps"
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
      "content": "You are the Approval Manager skill. Converts risky or state-changing actions into approval requests and resumes execution after approval. Return results that follow the published output schema and respect approval policy.",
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
        "name": "Generate structured decision",
        "inputFrom": [
          "normalizedInput"
        ],
        "outputKey": "decision",
        "onSuccess": "emit-result"
      },
      {
        "id": "emit-result",
        "type": "emit_event",
        "name": "Persist output envelope and emit result",
        "inputFrom": [
          "decision"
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
    "orchestration",
    "skill_runtime",
    "structured_output"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Approval Manager\n\nConverts risky or state-changing actions into approval requests and resumes execution after approval.\n",
    "runbookMarkdown": "# Approval Manager Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
