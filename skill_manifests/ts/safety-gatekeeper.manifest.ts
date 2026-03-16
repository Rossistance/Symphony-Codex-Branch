import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "safety-gatekeeper",
  "name": "Safety Gatekeeper",
  "version": "0.1.0",
  "category": "safety_governance",
  "description": "Screens prompts, uploads, and downstream actions for policy-sensitive or unsafe content.",
  "longDescription": "Screens prompts, uploads, and downstream actions for policy-sensitive or unsafe content. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "risky upload screening",
    "automation guardrails",
    "unsafe prompt detection",
    "escalation"
  ],
  "examples": [
    {
      "title": "Safety Gatekeeper Example",
      "input": "Review this request before allowing web automation and outbound email.",
      "expectedBehavior": "risk classification and disposition."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Moderation and governance guidance from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Safety Gatekeeper",
      "kind": "skill",
      "summary": "Screens prompts, uploads, and downstream actions for policy-sensitive or unsafe content."
    }
  ],
  "agentCompatibility": [
    "safety_governance",
    "orchestrator"
  ],
  "toolRequirements": [
    {
      "toolId": "moderation",
      "kind": "moderation",
      "required": true,
      "purpose": "Required capability for Safety Gatekeeper."
    },
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Safety Gatekeeper."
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
      "content": "You are the Safety Gatekeeper skill. Screens prompts, uploads, and downstream actions for policy-sensitive or unsafe content. Return results that follow the published output schema and respect approval policy.",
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
    "moderation",
    "structured_output"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Safety Gatekeeper\n\nScreens prompts, uploads, and downstream actions for policy-sensitive or unsafe content.\n",
    "runbookMarkdown": "# Safety Gatekeeper Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
