import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "spreadsheet-cleaner",
  "name": "Spreadsheet Cleaner",
  "version": "0.1.0",
  "category": "coding",
  "description": "Reads messy tabular data, normalizes it, and outputs cleaned artifacts with summary diagnostics.",
  "longDescription": "Reads messy tabular data, normalizes it, and outputs cleaned artifacts with summary diagnostics. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "CSV cleanup",
    "workbook reconciliation",
    "duplicate removal",
    "type normalization"
  ],
  "examples": [
    {
      "title": "Spreadsheet Cleaner Example",
      "input": "Clean this export, standardize dates, and flag duplicates.",
      "expectedBehavior": "cleaned artifact summary and issue report."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Code interpreter data-work pattern from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Spreadsheet Cleaner",
      "kind": "skill",
      "summary": "Reads messy tabular data, normalizes it, and outputs cleaned artifacts with summary diagnostics."
    }
  ],
  "agentCompatibility": [
    "coding",
    "research",
    "orchestrator"
  ],
  "toolRequirements": [
    {
      "toolId": "code_interpreter",
      "kind": "code_interpreter",
      "required": true,
      "purpose": "Required capability for Spreadsheet Cleaner."
    },
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Spreadsheet Cleaner."
    },
    {
      "toolId": "file_input",
      "kind": "file_input",
      "required": true,
      "purpose": "Required capability for Spreadsheet Cleaner."
    }
  ],
  "permissionProfile": {
    "defaultPermissionClass": "safe",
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
      "content": "You are the Spreadsheet Cleaner skill. Reads messy tabular data, normalizes it, and outputs cleaned artifacts with summary diagnostics. Return results that follow the published output schema and respect approval policy.",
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
      "description": "Writes cleaned spreadsheet artifacts when approved."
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
    "code_interpreter",
    "file_input",
    "structured_output"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Spreadsheet Cleaner\n\nReads messy tabular data, normalizes it, and outputs cleaned artifacts with summary diagnostics.\n",
    "runbookMarkdown": "# Spreadsheet Cleaner Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
