import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "semantic-retriever",
  "name": "Semantic Retriever",
  "version": "0.1.0",
  "category": "knowledge",
  "description": "Finds semantically similar documents, passages, records, or prior cases even without keyword overlap.",
  "longDescription": "Finds semantically similar documents, passages, records, or prior cases even without keyword overlap. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "similar incident search",
    "similar contract clause lookup",
    "prior-case matching",
    "memory recall"
  ],
  "examples": [
    {
      "title": "Semantic Retriever Example",
      "input": "Find past issues most similar to this outage report.",
      "expectedBehavior": "ranked match list with similarity metadata."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Retrieval and embeddings sections of the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Semantic Retriever",
      "kind": "skill",
      "summary": "Finds semantically similar documents, passages, records, or prior cases even without keyword overlap."
    }
  ],
  "agentCompatibility": [
    "knowledge",
    "research",
    "continuous_improvement"
  ],
  "toolRequirements": [
    {
      "toolId": "retrieval",
      "kind": "retrieval",
      "required": true,
      "purpose": "Required capability for Semantic Retriever."
    },
    {
      "toolId": "embeddings",
      "kind": "embeddings",
      "required": true,
      "purpose": "Required capability for Semantic Retriever."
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
      "content": "You are the Semantic Retriever skill. Finds semantically similar documents, passages, records, or prior cases even without keyword overlap. Return results that follow the published output schema and respect approval policy.",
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
    "embeddings",
    "retrieval"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Semantic Retriever\n\nFinds semantically similar documents, passages, records, or prior cases even without keyword overlap.\n",
    "runbookMarkdown": "# Semantic Retriever Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
