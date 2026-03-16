import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "meeting-transcriber",
  "name": "Meeting Transcriber",
  "version": "0.1.0",
  "category": "creative_media",
  "description": "Transcribes recordings or uploads into searchable text and extracts actionable highlights.",
  "longDescription": "Transcribes recordings or uploads into searchable text and extracts actionable highlights. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "meetings",
    "interviews",
    "customer calls",
    "voice memos"
  ],
  "examples": [
    {
      "title": "Meeting Transcriber Example",
      "input": "Transcribe this call and list decisions, blockers, and follow-ups.",
      "expectedBehavior": "transcript, summary, action items."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Speech-to-text patterns from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Meeting Transcriber",
      "kind": "skill",
      "summary": "Transcribes recordings or uploads into searchable text and extracts actionable highlights."
    }
  ],
  "agentCompatibility": [
    "creative_media",
    "executive_assistant",
    "research"
  ],
  "toolRequirements": [
    {
      "toolId": "speech_to_text",
      "kind": "speech_to_text",
      "required": true,
      "purpose": "Required capability for Meeting Transcriber."
    },
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Meeting Transcriber."
    },
    {
      "toolId": "file_input",
      "kind": "file_input",
      "required": true,
      "purpose": "Required capability for Meeting Transcriber."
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
      "content": "You are the Meeting Transcriber skill. Transcribes recordings or uploads into searchable text and extracts actionable highlights. Return results that follow the published output schema and respect approval policy.",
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
    "file_input",
    "speech_to_text",
    "structured_output"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Meeting Transcriber\n\nTranscribes recordings or uploads into searchable text and extracts actionable highlights.\n",
    "runbookMarkdown": "# Meeting Transcriber Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
