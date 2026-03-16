import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "digest-writer",
  "name": "Digest Writer",
  "version": "0.1.0",
  "category": "research",
  "description": "Turns multiple evidence sources into a concise digest, brief, or recurring summary with explicit source coverage.",
  "longDescription": "Turns multiple evidence sources into a concise digest, brief, or recurring summary with explicit source coverage. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "daily news briefs",
    "research digests",
    "team updates",
    "morning summaries"
  ],
  "examples": [
    {
      "title": "Digest Writer Example",
      "input": "Generate a 5-item morning digest from today's important email and calendar context.",
      "expectedBehavior": "bullet digest with evidence refs and freshness timestamp."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Research digest patterns such as ClawFeed."
    }
  ],
  "analogs": [
    {
      "name": "Digest Writer",
      "kind": "skill",
      "summary": "Turns multiple evidence sources into a concise digest, brief, or recurring summary with explicit source coverage."
    }
  ],
  "agentCompatibility": [
    "research",
    "executive_assistant",
    "orchestrator"
  ],
  "toolRequirements": [
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Digest Writer."
    },
    {
      "toolId": "web_search",
      "kind": "web_search",
      "required": true,
      "purpose": "Required capability for Digest Writer."
    },
    {
      "toolId": "file_search",
      "kind": "file_search",
      "required": true,
      "purpose": "Required capability for Digest Writer."
    },
    {
      "toolId": "gmail",
      "kind": "gmail",
      "required": true,
      "purpose": "Required capability for Digest Writer."
    },
    {
      "toolId": "google_calendar",
      "kind": "google_calendar",
      "required": true,
      "purpose": "Required capability for Digest Writer."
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
      "content": "You are the Digest Writer skill. Turns multiple evidence sources into a concise digest, brief, or recurring summary with explicit source coverage. Return results that follow the published output schema and respect approval policy.",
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
    "gmail",
    "google_calendar",
    "structured_output",
    "web_search"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Digest Writer\n\nTurns multiple evidence sources into a concise digest, brief, or recurring summary with explicit source coverage.\n",
    "runbookMarkdown": "# Digest Writer Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
