import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "task-router",
  "name": "Task Router",
  "version": "0.1.0",
  "category": "orchestration",
  "description": "Routes an incoming request into a structured execution plan, picking the best skills, tools, and agent profile for the job.",
  "longDescription": "Routes an incoming request into a structured execution plan, picking the best skills, tools, and agent profile for the job. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "multi-part user requests",
    "routing research vs coding vs executive tasks",
    "deciding when to split work into subflows"
  ],
  "examples": [
    {
      "title": "Task Router Example",
      "input": "Research three competitors, summarize the findings, and draft a follow-up email.",
      "expectedBehavior": "structured plan with steps, selected skills, approvals, and evidence expectations."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Core orchestrator behavior from the integrated catalog."
    }
  ],
  "analogs": [
    {
      "name": "Task Router",
      "kind": "skill",
      "summary": "Routes an incoming request into a structured execution plan, picking the best skills, tools, and agent profile for the job."
    }
  ],
  "agentCompatibility": [
    "orchestrator"
  ],
  "toolRequirements": [
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Task Router."
    },
    {
      "toolId": "tool_search",
      "kind": "tool_search",
      "required": true,
      "purpose": "Required capability for Task Router."
    },
    {
      "toolId": "skill_runtime",
      "kind": "skill_runtime",
      "required": true,
      "purpose": "Required capability for Task Router."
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
      "content": "You are the Task Router skill. Routes an incoming request into a structured execution plan, picking the best skills, tools, and agent profile for the job. Return results that follow the published output schema and respect approval policy.",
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
    "structured_output",
    "tool_search"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Task Router\n\nRoutes an incoming request into a structured execution plan, picking the best skills, tools, and agent profile for the job.\n",
    "runbookMarkdown": "# Task Router Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
