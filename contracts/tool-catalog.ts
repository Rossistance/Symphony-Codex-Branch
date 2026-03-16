import type { ToolDescriptor } from './shared-types';

export const toolCatalog: ToolDescriptor[] = [
  {
    "id": "web-search",
    "name": "Web Search",
    "kind": "web_search",
    "description": "Current internet search with source capture.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string"
        }
      },
      "required": [
        "query"
      ]
    },
    "permissionClass": "safe",
    "supportsDryRun": false,
    "supportsStreaming": false,
    "sideEffects": []
  },
  {
    "id": "page-fetch-extract",
    "name": "Page Fetch / Extract",
    "kind": "browser_fetch",
    "description": "Fetches and extracts page content for analysis.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "url": {
          "type": "string"
        }
      },
      "required": [
        "url"
      ]
    },
    "permissionClass": "safe",
    "supportsDryRun": false,
    "supportsStreaming": false,
    "sideEffects": []
  },
  {
    "id": "filesystem-read",
    "name": "Filesystem Read",
    "kind": "filesystem",
    "description": "Scoped local file read within configured workspace boundaries.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "path": {
          "type": "string"
        }
      },
      "required": [
        "path"
      ]
    },
    "permissionClass": "safe",
    "supportsDryRun": true,
    "supportsStreaming": false,
    "sideEffects": []
  },
  {
    "id": "filesystem-write",
    "name": "Filesystem Write",
    "kind": "filesystem",
    "description": "Scoped local file write within configured workspace boundaries.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "path": {
          "type": "string"
        },
        "content": {
          "type": "string"
        }
      },
      "required": [
        "path",
        "content"
      ]
    },
    "permissionClass": "approval_required",
    "supportsDryRun": true,
    "supportsStreaming": false,
    "sideEffects": [
      {
        "type": "filesystem_write",
        "description": "Mutates local files when approved."
      }
    ]
  },
  {
    "id": "file-organizer",
    "name": "File Organizer",
    "kind": "filesystem",
    "description": "Moves, renames, and organizes local files within policy.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "operations": {
          "type": "array"
        }
      },
      "required": [
        "operations"
      ]
    },
    "permissionClass": "approval_required",
    "supportsDryRun": true,
    "supportsStreaming": false,
    "sideEffects": [
      {
        "type": "filesystem_write",
        "description": "Renames or moves local files when approved."
      }
    ]
  },
  {
    "id": "code-helper",
    "name": "Code Helper",
    "kind": "structured_output",
    "description": "Produces code-oriented analyses and structured recommendations without direct side effects.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "request": {
          "type": "string"
        }
      },
      "required": [
        "request"
      ]
    },
    "permissionClass": "safe",
    "supportsDryRun": true,
    "supportsStreaming": true,
    "sideEffects": []
  },
  {
    "id": "shell-runner",
    "name": "Shell Runner",
    "kind": "shell",
    "description": "Runs local shell commands under approval and audit.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "command": {
          "type": "string"
        }
      },
      "required": [
        "command"
      ]
    },
    "permissionClass": "approval_required",
    "supportsDryRun": true,
    "supportsStreaming": true,
    "sideEffects": [
      {
        "type": "shell_execution",
        "description": "Runs local shell commands when approved."
      }
    ]
  },
  {
    "id": "memory-editor",
    "name": "Memory Editor",
    "kind": "filesystem",
    "description": "Creates and updates durable notes and memory entries.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "body": {
          "type": "string"
        }
      },
      "required": [
        "body"
      ]
    },
    "permissionClass": "safe",
    "supportsDryRun": true,
    "supportsStreaming": false,
    "sideEffects": []
  },
  {
    "id": "task-manager",
    "name": "Task Manager",
    "kind": "task_store",
    "description": "Creates, updates, completes, and lists local tasks.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "operation": {
          "type": "string"
        }
      },
      "required": [
        "operation"
      ]
    },
    "permissionClass": "safe",
    "supportsDryRun": true,
    "supportsStreaming": false,
    "sideEffects": []
  },
  {
    "id": "reminder-manager",
    "name": "Reminder Manager",
    "kind": "reminder_store",
    "description": "Creates and updates local reminders and delivery targets.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "operation": {
          "type": "string"
        }
      },
      "required": [
        "operation"
      ]
    },
    "permissionClass": "safe",
    "supportsDryRun": true,
    "supportsStreaming": false,
    "sideEffects": []
  },
  {
    "id": "gmail-toolkit",
    "name": "Gmail Toolkit",
    "kind": "gmail",
    "description": "Reads, drafts, and sends Gmail content under connector auth and approval policy.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "operation": {
          "type": "string"
        }
      },
      "required": [
        "operation"
      ]
    },
    "outputSchema": {
      "type": "object"
    },
    "permissionClass": "approval_required",
    "supportsDryRun": true,
    "supportsStreaming": false,
    "requiredConnectors": [
      "gmail"
    ],
    "sideEffects": [
      {
        "type": "connector_auth",
        "description": "Requires Gmail connector authentication."
      },
      {
        "type": "email_send",
        "description": "May send email when approved."
      }
    ]
  },
  {
    "id": "google-calendar-toolkit",
    "name": "Google Calendar Toolkit",
    "kind": "google_calendar",
    "description": "Reads and mutates Google Calendar events under connector auth and approval policy.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "operation": {
          "type": "string"
        }
      },
      "required": [
        "operation"
      ]
    },
    "outputSchema": {
      "type": "object"
    },
    "permissionClass": "approval_required",
    "supportsDryRun": true,
    "supportsStreaming": false,
    "requiredConnectors": [
      "google_calendar"
    ],
    "sideEffects": [
      {
        "type": "connector_auth",
        "description": "Requires Google Calendar connector authentication."
      },
      {
        "type": "calendar_mutation",
        "description": "May create or update calendar events when approved."
      }
    ]
  },
  {
    "id": "tool-search",
    "name": "Tool Search",
    "kind": "tool_search",
    "description": "Discovers relevant local tools and skills at runtime.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string"
        }
      },
      "required": [
        "query"
      ]
    },
    "permissionClass": "safe",
    "supportsDryRun": true,
    "supportsStreaming": false,
    "sideEffects": []
  },
  {
    "id": "structured-output",
    "name": "Structured Output",
    "kind": "structured_output",
    "description": "Converts model work into typed response envelopes.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "schemaId": {
          "type": "string"
        }
      },
      "required": [
        "schemaId"
      ]
    },
    "permissionClass": "safe",
    "supportsDryRun": true,
    "supportsStreaming": true,
    "sideEffects": []
  },
  {
    "id": "skill-runtime",
    "name": "Skill Runtime",
    "kind": "skill_runtime",
    "description": "Loads and executes installable skills through the local registry.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "skillId": {
          "type": "string"
        }
      },
      "required": [
        "skillId"
      ]
    },
    "permissionClass": "safe",
    "supportsDryRun": true,
    "supportsStreaming": true,
    "sideEffects": []
  }
];
