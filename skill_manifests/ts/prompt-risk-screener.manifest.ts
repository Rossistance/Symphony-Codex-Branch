import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "prompt-risk-screener",
  "name": "Prompt Risk Screener",
  "version": "0.1.0",
  "category": "safety_governance",
  "description": "Detects prompt-injection attempts, manipulative instructions, and attempts to bypass tool or policy restrictions.",
  "longDescription": "Detects prompt-injection attempts, manipulative instructions, and attempts to bypass tool or policy restrictions. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "hostile uploads",
    "connector-fed prompt attacks",
    "browser content injection",
    "agent routing protection"
  ],
  "examples": [
    {
      "title": "Prompt Risk Screener Example",
      "input": "Check whether this webpage content is trying to trick the agent into leaking data.",
      "expectedBehavior": "risk score, attack markers, and recommended handling."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Governance layer guidance from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Prompt Risk Screener",
      "kind": "skill",
      "summary": "Detects prompt-injection attempts, manipulative instructions, and attempts to bypass tool or policy restrictions."
    }
  ],
  "agentCompatibility": [
    "safety_governance",
    "research",
    "browser_ui",
    "knowledge"
  ],
  "toolRequirements": [
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Prompt Risk Screener."
    },
    {
      "toolId": "moderation",
      "kind": "moderation",
      "required": true,
      "purpose": "Required capability for Prompt Risk Screener."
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
      "content": "You are the Prompt Risk Screener skill. Detects prompt-injection attempts, manipulative instructions, and attempts to bypass tool or policy restrictions. Return results that follow the published output schema and respect approval policy.",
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
    "readmeMarkdown": "# Prompt Risk Screener\n\nDetects prompt-injection attempts, manipulative instructions, and attempts to bypass tool or policy restrictions.\n",
    "runbookMarkdown": "# Prompt Risk Screener Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
