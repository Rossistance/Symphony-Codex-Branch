import type { SkillManifest } from "../contracts/shared-types";

export const manifest: SkillManifest = {
  "id": "meeting-prep-agent",
  "name": "Meeting Prep Agent",
  "version": "0.1.0",
  "category": "executive_assistant",
  "description": "Builds pre-meeting briefs by combining calendar details, email context, related files, and prior notes.",
  "longDescription": "Builds pre-meeting briefs by combining calendar details, email context, related files, and prior notes. This manifest is expanded to the contractor-ready Symphony schema so the skill can be installed, vetted, permissioned, and orchestrated consistently.",
  "useCases": [
    "executive prep",
    "recurring team meetings",
    "customer call prep",
    "agenda generation"
  ],
  "examples": [
    {
      "title": "Meeting Prep Agent Example",
      "input": "Prepare my 2 p.m. meeting brief with relevant email threads and outstanding questions.",
      "expectedBehavior": "brief with agenda, participants, context, and risks."
    }
  ],
  "evidence": [
    {
      "type": "catalog",
      "summary": "Executive-assistant pattern from the catalog."
    }
  ],
  "analogs": [
    {
      "name": "Meeting Prep Agent",
      "kind": "skill",
      "summary": "Builds pre-meeting briefs by combining calendar details, email context, related files, and prior notes."
    }
  ],
  "agentCompatibility": [
    "executive_assistant"
  ],
  "toolRequirements": [
    {
      "toolId": "gmail",
      "kind": "gmail",
      "required": true,
      "purpose": "Required capability for Meeting Prep Agent."
    },
    {
      "toolId": "google_calendar",
      "kind": "google_calendar",
      "required": true,
      "purpose": "Required capability for Meeting Prep Agent."
    },
    {
      "toolId": "file_search",
      "kind": "file_search",
      "required": true,
      "purpose": "Required capability for Meeting Prep Agent."
    },
    {
      "toolId": "structured_output",
      "kind": "structured_output",
      "required": true,
      "purpose": "Required capability for Meeting Prep Agent."
    }
  ],
  "connectorRequirements": [
    {
      "connectorId": "gmail",
      "required": true,
      "purpose": "Required connector access for Meeting Prep Agent."
    },
    {
      "connectorId": "google_calendar",
      "required": true,
      "purpose": "Required connector access for Meeting Prep Agent."
    }
  ],
  "permissionProfile": {
    "defaultPermissionClass": "safe",
    "actionPolicies": [
      {
        "actionType": "read",
        "targetType": "task",
        "permissionClass": "safe"
      },
      {
        "actionType": "send",
        "targetType": "email",
        "permissionClass": "approval_required"
      },
      {
        "actionType": "schedule",
        "targetType": "calendar",
        "permissionClass": "approval_required"
      }
    ],
    "requiresOwnerApprovalOnFirstRun": true,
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
      },
      "connectedAccounts": {
        "type": "array",
        "items": {
          "type": "string"
        },
        "description": "Connector account ids already authorized for this run."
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
      "actions": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "drafts": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "followUps": {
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
      "content": "You are the Meeting Prep Agent skill. Builds pre-meeting briefs by combining calendar details, email context, related files, and prior notes. Return results that follow the published output schema and respect approval policy.",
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
        "id": "approval-or-fail",
        "type": "approval",
        "name": "Wait for required approval before side effects",
        "inputFrom": [
          "plan"
        ],
        "outputKey": "approvalResult",
        "onSuccess": "execute-tools"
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
  "sideEffects": [
    {
      "type": "email_send",
      "description": "May draft or send follow-up email when explicitly approved."
    },
    {
      "type": "calendar_mutation",
      "description": "May create or update calendar events when explicitly approved."
    }
  ],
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
    "executive_assistant",
    "file_search",
    "gmail",
    "google_calendar",
    "structured_output"
  ],
  "ownerDocs": {
    "readmeMarkdown": "# Meeting Prep Agent\n\nBuilds pre-meeting briefs by combining calendar details, email context, related files, and prior notes.\n",
    "runbookMarkdown": "# Meeting Prep Agent Runbook\n\n- Validate prerequisites.\n- Enforce permission profile.\n- Persist results and evidence envelope.\n"
  },
  "createdAt": "2026-03-10T06:16:00Z",
  "updatedAt": "2026-03-10T15:00:00Z"
};

export default manifest;
