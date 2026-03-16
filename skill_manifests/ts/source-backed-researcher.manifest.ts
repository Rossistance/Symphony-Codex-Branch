import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "source-backed-researcher",
  "name": "Source-Backed Researcher",
  "version": "0.1.0",
  "category": "research",
  "description": "Produces current, evidence-grounded answers from web and file sources with preserved provenance.",
  "longDescription": "Produces current, evidence-grounded answers from web and file sources with preserved provenance. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "market research",
    "policy updates",
    "source-grounded summaries",
    "freshness-sensitive factual work"
  ],
  "examples": [
    {
      "title": "Source-Backed Researcher Example",
      "input": "Summarize the latest state of local-first AI assistants with cited sources.",
      "expectedBehavior": "grounded answer envelope with evidence refs."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Research agent and web-search guidance from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Source-Backed Researcher",
      "kind": "skill",
      "summary": "Produces current, evidence-grounded answers from web and file sources with preserved provenance."
    }
  ],
  "agentCompatibility": [
    "research",
    "orchestrator"
  ],
  "toolRequirements": [
    {
      "toolId": "web_search",
      "kind": "web_search",
      "required": true,
      "purpose": "Required capability for Source-Backed Researcher."
    },
    {
      "toolId": "file_search",
      "kind": "file_search",
      "required": true,
      "purpose": "Required capability for Source-Backed Researcher."
    },
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Source-Backed Researcher."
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
      "findings": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "evidenceRefs": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "freshnessAssessment": {
        "type": "string"
      }
    },
    "required": [
      "summary",
      "findings"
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
      "content": "You are the Source-Backed Researcher skill. Produces current, evidence-grounded answers from web and file sources with preserved provenance. Return results that follow the published output schema and respect approval policy.",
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
    "freshnessRequired": true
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
    "research",
    "file_search",
    "structured_output",
    "web_search"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Source-Backed Researcher\n\nProduces current, evidence-grounded answers from web and file sources with preserved provenance.\n",
    "runbookMarkdown": "# Source-Backed Researcher Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
