import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "workflow-evaluator",
  "name": "Workflow Evaluator",
  "version": "0.1.0",
  "category": "continuous_improvement",
  "description": "Scores completed workflows against expected outputs, evidence quality, approvals, and user corrections.",
  "longDescription": "Scores completed workflows against expected outputs, evidence quality, approvals, and user corrections. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "release readiness",
    "skill comparison",
    "quality scoring",
    "failure analysis"
  ],
  "examples": [
    {
      "title": "Workflow Evaluator Example",
      "input": "Evaluate yesterday's research workflows and identify low-confidence outputs.",
      "expectedBehavior": "evaluation scorecard and issue list."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Workflow evaluation pattern from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Workflow Evaluator",
      "kind": "skill",
      "summary": "Scores completed workflows against expected outputs, evidence quality, approvals, and user corrections."
    }
  ],
  "agentCompatibility": [
    "continuous_improvement",
    "safety_governance"
  ],
  "toolRequirements": [
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Workflow Evaluator."
    },
    {
      "toolId": "file_search",
      "kind": "file_search",
      "required": true,
      "purpose": "Required capability for Workflow Evaluator."
    },
    {
      "toolId": "retrieval",
      "kind": "retrieval",
      "required": true,
      "purpose": "Required capability for Workflow Evaluator."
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
      "content": "You are the Workflow Evaluator skill. Scores completed workflows against expected outputs, evidence quality, approvals, and user corrections. Return results that follow the published output schema and respect approval policy.",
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
    "readmeMarkdown": "# Workflow Evaluator\n\nScores completed workflows against expected outputs, evidence quality, approvals, and user corrections.\n",
    "runbookMarkdown": "# Workflow Evaluator Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
