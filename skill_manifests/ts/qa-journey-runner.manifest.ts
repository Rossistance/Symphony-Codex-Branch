import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "qa-journey-runner",
  "name": "QA Journey Runner",
  "version": "0.1.0",
  "category": "browser_ui",
  "description": "Runs an end-to-end user journey through a UI and records breakpoints, screenshots, and observations.",
  "longDescription": "Runs an end-to-end user journey through a UI and records breakpoints, screenshots, and observations. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "regression checks",
    "onboarding-flow validation",
    "checkout-flow checks",
    "dashboard QA"
  ],
  "examples": [
    {
      "title": "QA Journey Runner Example",
      "input": "Run the signup flow and note where the user gets blocked.",
      "expectedBehavior": "step-by-step QA report with failure evidence."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Browser automation and QA patterns from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "QA Journey Runner",
      "kind": "skill",
      "summary": "Runs an end-to-end user journey through a UI and records breakpoints, screenshots, and observations."
    }
  ],
  "agentCompatibility": [
    "browser_ui"
  ],
  "toolRequirements": [
    {
      "toolId": "computer_use",
      "kind": "computer_use",
      "required": true,
      "purpose": "Required capability for QA Journey Runner."
    },
    {
      "toolId": "shell",
      "kind": "shell",
      "required": false,
      "purpose": "Optional capability for dynamic code execution and test runs during QA journeys."
    },
    {
      "toolId": "local_shell",
      "kind": "local_shell",
      "required": false,
      "purpose": "Optional capability for dynamic code execution and test runs during QA journeys."
    },
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for QA Journey Runner."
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
        "actionType": "browse",
        "targetType": "browser",
        "permissionClass": "approval_required"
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
      "stepsTaken": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "findings": {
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
      "content": "You are the QA Journey Runner skill. Runs an end-to-end user journey through a UI and records breakpoints, screenshots, and observations. Return results that follow the published output schema and respect approval policy.",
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
      "type": "browser_automation",
      "description": "May drive UI interactions in browser/app surfaces."
    },
    {
      "type": "shell_execution",
      "description": "May execute project commands for dynamic QA validation and test runs."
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
    "browser_ui",
    "computer_use",
    "structured_output"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# QA Journey Runner\n\nRuns an end-to-end user journey through a UI and records breakpoints, screenshots, and observations.\n",
    "runbookMarkdown": "# QA Journey Runner Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
