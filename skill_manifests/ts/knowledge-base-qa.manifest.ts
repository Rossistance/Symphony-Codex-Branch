import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "knowledge-base-qa",
  "name": "Knowledge Base Q&A",
  "version": "0.1.0",
  "category": "knowledge",
  "description": "Answers only from approved internal or uploaded corpora and refuses unsupported claims.",
  "longDescription": "Answers only from approved internal or uploaded corpora and refuses unsupported claims. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "policy lookup",
    "SOP questions",
    "contract folder Q&A",
    "internal handbook support"
  ],
  "examples": [
    {
      "title": "Knowledge Base Q&A Example",
      "input": "Answer only from the uploaded employee handbook: what is the PTO carryover rule?",
      "expectedBehavior": "answer plus corpus evidence refs."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Knowledge-agent pattern from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Knowledge Base Q&A",
      "kind": "skill",
      "summary": "Answers only from approved internal or uploaded corpora and refuses unsupported claims."
    }
  ],
  "agentCompatibility": [
    "knowledge",
    "orchestrator"
  ],
  "toolRequirements": [
    {
      "toolId": "file_search",
      "kind": "file_search",
      "required": true,
      "purpose": "Required capability for Knowledge Base Q&A."
    },
    {
      "toolId": "retrieval",
      "kind": "retrieval",
      "required": true,
      "purpose": "Required capability for Knowledge Base Q&A."
    },
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Knowledge Base Q&A."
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
      "answer": {
        "type": "string"
      },
      "evidenceRefs": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "confidence": {
        "type": "string"
      }
    },
    "required": [
      "answer"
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
      "content": "You are the Knowledge Base Q&A skill. Answers only from approved internal or uploaded corpora and refuses unsupported claims. Return results that follow the published output schema and respect approval policy.",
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
    "knowledge",
    "file_search",
    "retrieval",
    "structured_output"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Knowledge Base Q&A\n\nAnswers only from approved internal or uploaded corpora and refuses unsupported claims.\n",
    "runbookMarkdown": "# Knowledge Base Q&A Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
