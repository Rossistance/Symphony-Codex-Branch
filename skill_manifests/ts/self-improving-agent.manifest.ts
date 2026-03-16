import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "self-improving-agent",
  "name": "Self-Improving Agent",
  "version": "0.1.0",
  "category": "continuous_improvement",
  "description": "Watches failures, corrections, and repeated friction points, then proposes improvements to prompts, routing, or skills.",
  "longDescription": "Watches failures, corrections, and repeated friction points, then proposes improvements to prompts, routing, or skills. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "repeated workflow failures",
    "performance drift",
    "prompt tuning suggestions",
    "policy refinements"
  ],
  "examples": [
    {
      "title": "Self-Improving Agent Example",
      "input": "Analyze the last 50 failed coding runs and identify the top recurring causes.",
      "expectedBehavior": "failure patterns, proposed changes, confidence."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Self-improvement patterns from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Self-Improving Agent",
      "kind": "skill",
      "summary": "Watches failures, corrections, and repeated friction points, then proposes improvements to prompts, routing, or skills."
    }
  ],
  "agentCompatibility": [
    "continuous_improvement"
  ],
  "toolRequirements": [
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Self-Improving Agent."
    },
    {
      "toolId": "file_search",
      "kind": "file_search",
      "required": true,
      "purpose": "Required capability for Self-Improving Agent."
    },
    {
      "toolId": "retrieval",
      "kind": "retrieval",
      "required": true,
      "purpose": "Required capability for Self-Improving Agent."
    }
  ],
  "permissionProfile": {
    "defaultPermissionClass": "safe",
    "actionPolicies": [
      {
        "actionType": "read",
        "targetType": "memory",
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
      "observations": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "recommendedChanges": {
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
      "content": "You are the Self-Improving Agent skill. Watches failures, corrections, and repeated friction points, then proposes improvements to prompts, routing, or skills. Return results that follow the published output schema and respect approval policy.",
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
    "continuous_improvement",
    "file_search",
    "retrieval",
    "structured_output"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Self-Improving Agent\n\nWatches failures, corrections, and repeated friction points, then proposes improvements to prompts, routing, or skills.\n",
    "runbookMarkdown": "# Self-Improving Agent Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
