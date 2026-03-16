import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "drive-librarian",
  "name": "Drive Librarian",
  "version": "0.1.0",
  "category": "executive_assistant",
  "description": "Finds the right working document in Drive and summarizes what matters.",
  "longDescription": "Finds the right working document in Drive and summarizes what matters. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "latest-brief lookup",
    "asset retrieval",
    "working-doc summaries",
    "folder overviews"
  ],
  "examples": [
    {
      "title": "Drive Librarian Example",
      "input": "Find the latest project brief in Drive and summarize changes.",
      "expectedBehavior": "selected file, rationale, and summary."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Google Drive connector pattern from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Drive Librarian",
      "kind": "skill",
      "summary": "Finds the right working document in Drive and summarizes what matters."
    }
  ],
  "agentCompatibility": [
    "executive_assistant",
    "knowledge"
  ],
  "toolRequirements": [
    {
      "toolId": "google_drive",
      "kind": "google_drive",
      "required": true,
      "purpose": "Required capability for Drive Librarian."
    },
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Drive Librarian."
    },
    {
      "toolId": "file_search",
      "kind": "file_search",
      "required": true,
      "purpose": "Required capability for Drive Librarian."
    }
  ],
  "connectorRequirements": [
    {
      "connectorId": "google_drive",
      "required": true,
      "purpose": "Required connector access for Drive Librarian."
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
      },
      "connectedAccounts": {
        "type": "array",
        "items": {
          "type": "string"
        },
        "description": "Connector account ids already authorized for this run."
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
      "actions": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "drafts": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "followUps": {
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
      "content": "You are the Drive Librarian skill. Finds the right working document in Drive and summarizes what matters. Return results that follow the published output schema and respect approval policy.",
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
    "mode": "required",
    "minimumEvidenceCount": 1,
    "allowUnsourcedAnswer": false,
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
    "executive_assistant",
    "file_search",
    "google_drive",
    "structured_output"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Drive Librarian\n\nFinds the right working document in Drive and summarizes what matters.\n",
    "runbookMarkdown": "# Drive Librarian Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
