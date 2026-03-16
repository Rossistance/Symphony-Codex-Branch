import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "tool-chooser",
  "name": "Tool Chooser",
  "version": "0.1.0",
  "category": "orchestration",
  "description": "Chooses the narrowest valid tool set for a job and avoids overloading the context with unnecessary capabilities.",
  "longDescription": "Chooses the narrowest valid tool set for a job and avoids overloading the context with unnecessary capabilities. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "dynamic tool selection",
    "lazy loading from large catalogs",
    "selecting between search, file, shell, or connector actions"
  ],
  "examples": [
    {
      "title": "Tool Chooser Example",
      "input": "Only load Gmail read tools and calendar read tools for a morning brief.",
      "expectedBehavior": "selected tools with reasoning and excluded tools."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Tool-search driven discovery pattern from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Tool Chooser",
      "kind": "skill",
      "summary": "Chooses the narrowest valid tool set for a job and avoids overloading the context with unnecessary capabilities."
    }
  ],
  "agentCompatibility": [
    "orchestrator",
    "executive_assistant",
    "research",
    "coding"
  ],
  "toolRequirements": [
    {
      "toolId": "tool_search",
      "kind": "tool_search",
      "required": true,
      "purpose": "Required capability for Tool Chooser."
    },
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Tool Chooser."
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
      "content": "You are the Tool Chooser skill. Chooses the narrowest valid tool set for a job and avoids overloading the context with unnecessary capabilities. Return results that follow the published output schema and respect approval policy.",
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
    "structured_output",
    "tool_search"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Tool Chooser\n\nChooses the narrowest valid tool set for a job and avoids overloading the context with unnecessary capabilities.\n",
    "runbookMarkdown": "# Tool Chooser Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
