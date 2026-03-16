import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "refactorer",
  "name": "Refactorer",
  "version": "0.1.0",
  "category": "coding",
  "description": "Restructures code while preserving behavior, typically across multiple files and modules.",
  "longDescription": "Restructures code while preserving behavior, typically across multiple files and modules. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "component extraction",
    "API cleanup",
    "folder reorganization",
    "style enforcement"
  ],
  "examples": [
    {
      "title": "Refactorer Example",
      "input": "Refactor this service into smaller modules without changing external behavior.",
      "expectedBehavior": "refactor plan, patch set, verification checklist."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Coding skill family in the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Refactorer",
      "kind": "skill",
      "summary": "Restructures code while preserving behavior, typically across multiple files and modules."
    }
  ],
  "agentCompatibility": [
    "coding"
  ],
  "toolRequirements": [
    {
      "toolId": "apply_patch",
      "kind": "apply_patch",
      "required": true,
      "purpose": "Required capability for Refactorer."
    },
    {
      "toolId": "filesystem",
      "kind": "filesystem",
      "required": true,
      "purpose": "Required capability for Refactorer."
    },
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Refactorer."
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
      "content": "You are the Refactorer skill. Restructures code while preserving behavior, typically across multiple files and modules. Return results that follow the published output schema and respect approval policy.",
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
    "readmeMarkdown": "# Refactorer\n\nRestructures code while preserving behavior, typically across multiple files and modules.\n",
    "runbookMarkdown": "# Refactorer Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
