import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "mockup-generator",
  "name": "Mockup Generator",
  "version": "0.1.0",
  "category": "creative_media",
  "description": "Converts a product or content brief into generated visual mockups or concept frames.",
  "longDescription": "Converts a product or content brief into generated visual mockups or concept frames. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "campaign concepts",
    "lesson visuals",
    "UI concept imagery",
    "creative brainstorming"
  ],
  "examples": [
    {
      "title": "Mockup Generator Example",
      "input": "Generate three visual directions for a local-first assistant landing page.",
      "expectedBehavior": "generated artifact refs with prompt summary."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Image-generation patterns from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Mockup Generator",
      "kind": "skill",
      "summary": "Converts a product or content brief into generated visual mockups or concept frames."
    }
  ],
  "agentCompatibility": [
    "creative_media",
    "product_app"
  ],
  "toolRequirements": [
    {
      "toolId": "image_generation",
      "kind": "image_generation",
      "required": true,
      "purpose": "Required capability for Mockup Generator."
    },
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Mockup Generator."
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
      "artifacts": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "notes": {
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
      "content": "You are the Mockup Generator skill. Converts a product or content brief into generated visual mockups or concept frames. Return results that follow the published output schema and respect approval policy.",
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
    "creative_media",
    "image_generation",
    "structured_output"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Mockup Generator\n\nConverts a product or content brief into generated visual mockups or concept frames.\n",
    "runbookMarkdown": "# Mockup Generator Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
