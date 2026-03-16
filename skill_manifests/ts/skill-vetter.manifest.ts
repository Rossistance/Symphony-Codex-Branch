import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "skill-vetter",
  "name": "Skill Vetter",
  "version": "0.1.0",
  "category": "safety_governance",
  "description": "Reviews a skill's metadata, permissions, side effects, and runtime expectations before approval.",
  "longDescription": "Reviews a skill's metadata, permissions, side effects, and runtime expectations before approval. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "first install review",
    "permission audits",
    "registry governance",
    "suspicious skill inspection"
  ],
  "examples": [
    {
      "title": "Skill Vetter Example",
      "input": "Review this local skill bundle and tell me whether it is safe to enable.",
      "expectedBehavior": "vetting decision, risk notes, and required restrictions."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Skill Vetter pattern from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Skill Vetter",
      "kind": "skill",
      "summary": "Reviews a skill's metadata, permissions, side effects, and runtime expectations before approval."
    }
  ],
  "agentCompatibility": [
    "safety_governance"
  ],
  "toolRequirements": [
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Skill Vetter."
    },
    {
      "toolId": "file_input",
      "kind": "file_input",
      "required": true,
      "purpose": "Required capability for Skill Vetter."
    },
    {
      "toolId": "skill_runtime",
      "kind": "skill_runtime",
      "required": true,
      "purpose": "Required capability for Skill Vetter."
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
      "decision": {
        "type": "string",
        "enum": [
          "allow",
          "review",
          "deny"
        ]
      },
      "summary": {
        "type": "string"
      },
      "reasons": {
        "type": "array",
        "items": {
          "type": "string"
        }
      }
    },
    "required": [
      "decision",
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
      "content": "You are the Skill Vetter skill. Reviews a skill's metadata, permissions, side effects, and runtime expectations before approval. Return results that follow the published output schema and respect approval policy.",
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
    "safety_governance",
    "file_input",
    "skill_runtime",
    "structured_output"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Skill Vetter\n\nReviews a skill's metadata, permissions, side effects, and runtime expectations before approval.\n",
    "runbookMarkdown": "# Skill Vetter Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
