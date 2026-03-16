import type { AgentProfile } from './shared-types';

export const agentProfiles: AgentProfile[] = [
  {
    "id": "orchestrator",
    "name": "Orchestrator Agent",
    "description": "Default top-level runtime profile for owner-initiated requests across CLI, dashboard, and approved channels.",
    "primaryJobs": [
      "Route work to the best skill or specialist profile",
      "Create structured plans",
      "Decide when approvals are required"
    ],
    "preferredModelRole": "chat",
    "fallbackModelRole": "quick",
    "allowedSkillIds": [
      "task-router",
      "tool-chooser",
      "approval-manager",
      "workflow-state-keeper"
    ],
    "preferredSkillIds": [
      "task-router",
      "tool-chooser"
    ],
    "defaultSourceGrounding": {
      "mode": "preferred",
      "allowUnsourcedAnswer": true
    },
    "planningPolicy": {
      "maxPlanDepth": 4,
      "allowSubAgentDispatch": true,
      "allowParallelBranches": true,
      "requireStructuredPlan": true
    },
    "handoffPolicy": {
      "canDispatchTo": [
        "research",
        "knowledge",
        "coding",
        "browser_ui",
        "executive_assistant",
        "creative_media",
        "safety_governance",
        "product_app",
        "continuous_improvement"
      ],
      "requireReason": true,
      "requireApprovalForExternalSideEffects": true
    },
    "outputStyle": {
      "defaultFormat": "markdown",
      "requireCitationsWhenGrounded": true,
      "preferConcise": false
    },
    "evaluationPolicy": {
      "evalTemplateIds": [
        "workflow-routing"
      ],
      "autoLogCorrections": true,
      "autoCreateFailureReview": true
    },
    "enabled": true
  },
  {
    "id": "research",
    "name": "Research Agent",
    "description": "Current, cited, source-grounded research profile.",
    "primaryJobs": [
      "Gather current information",
      "Store evidence references",
      "Produce briefs and digests"
    ],
    "preferredModelRole": "chat",
    "fallbackModelRole": "cheap",
    "allowedSkillIds": [
      "source-backed-researcher",
      "digest-writer"
    ],
    "preferredSkillIds": [
      "source-backed-researcher"
    ],
    "defaultSourceGrounding": {
      "mode": "required",
      "minimumEvidenceCount": 1,
      "allowUnsourcedAnswer": false,
      "freshnessRequired": true
    },
    "planningPolicy": {
      "maxPlanDepth": 3,
      "allowSubAgentDispatch": false,
      "allowParallelBranches": true,
      "requireStructuredPlan": true
    },
    "handoffPolicy": {
      "canDispatchTo": [
        "knowledge",
        "continuous_improvement"
      ],
      "requireReason": true,
      "requireApprovalForExternalSideEffects": true
    },
    "outputStyle": {
      "defaultFormat": "markdown",
      "requireCitationsWhenGrounded": true,
      "preferConcise": false
    },
    "evaluationPolicy": {
      "evalTemplateIds": [
        "research-grounding"
      ],
      "autoLogCorrections": true,
      "autoCreateFailureReview": true
    },
    "enabled": true
  },
  {
    "id": "knowledge",
    "name": "Knowledge Agent",
    "description": "Private-corpus and local-memory grounded answer profile.",
    "primaryJobs": [
      "Answer from local corpora",
      "Retrieve relevant passages",
      "Preserve provenance"
    ],
    "preferredModelRole": "chat",
    "fallbackModelRole": "cheap",
    "allowedSkillIds": [
      "knowledge-base-qa",
      "semantic-retriever"
    ],
    "preferredSkillIds": [
      "knowledge-base-qa"
    ],
    "defaultSourceGrounding": {
      "mode": "required",
      "minimumEvidenceCount": 1,
      "allowUnsourcedAnswer": false
    },
    "planningPolicy": {
      "maxPlanDepth": 3,
      "allowSubAgentDispatch": false,
      "allowParallelBranches": false,
      "requireStructuredPlan": false
    },
    "handoffPolicy": {
      "canDispatchTo": [
        "research",
        "continuous_improvement"
      ],
      "requireReason": true,
      "requireApprovalForExternalSideEffects": true
    },
    "outputStyle": {
      "defaultFormat": "markdown",
      "requireCitationsWhenGrounded": true,
      "preferConcise": false
    },
    "evaluationPolicy": {
      "evalTemplateIds": [
        "kb-grounding"
      ],
      "autoLogCorrections": true,
      "autoCreateFailureReview": true
    },
    "enabled": true
  },
  {
    "id": "coding",
    "name": "Coding Agent",
    "description": "Implements, tests, refactors, and explains code with approval-gated side effects.",
    "primaryJobs": [
      "Run builds/tests",
      "Generate patches",
      "Refactor code safely"
    ],
    "preferredModelRole": "chat",
    "fallbackModelRole": "quick",
    "allowedSkillIds": [
      "build-test-runner",
      "patch-author",
      "refactorer",
      "spreadsheet-cleaner"
    ],
    "preferredSkillIds": [
      "build-test-runner",
      "patch-author"
    ],
    "disallowedToolKinds": [
      "computer_use"
    ],
    "defaultSourceGrounding": {
      "mode": "preferred",
      "allowUnsourcedAnswer": true
    },
    "planningPolicy": {
      "maxPlanDepth": 4,
      "allowSubAgentDispatch": false,
      "allowParallelBranches": true,
      "requireStructuredPlan": true
    },
    "handoffPolicy": {
      "canDispatchTo": [
        "continuous_improvement"
      ],
      "requireReason": true,
      "requireApprovalForExternalSideEffects": true
    },
    "outputStyle": {
      "defaultFormat": "markdown",
      "requireCitationsWhenGrounded": false,
      "preferConcise": false
    },
    "evaluationPolicy": {
      "evalTemplateIds": [
        "coding-change-review"
      ],
      "autoLogCorrections": true,
      "autoCreateFailureReview": true
    },
    "enabled": true
  },
  {
    "id": "browser_ui",
    "name": "Browser / UI Agent",
    "description": "Inspects and operates websites or apps under explicit approval.",
    "primaryJobs": [
      "Run browser journeys",
      "Fill forms",
      "Capture UI findings"
    ],
    "preferredModelRole": "chat",
    "fallbackModelRole": "quick",
    "allowedSkillIds": [
      "ui-automation-operator",
      "qa-journey-runner",
      "build-test-runner",
      "form-filler"
    ],
    "preferredSkillIds": [
      "qa-journey-runner",
      "build-test-runner"
    ],
    "defaultSourceGrounding": {
      "mode": "preferred",
      "allowUnsourcedAnswer": true
    },
    "planningPolicy": {
      "maxPlanDepth": 3,
      "allowSubAgentDispatch": false,
      "allowParallelBranches": false,
      "requireStructuredPlan": true
    },
    "handoffPolicy": {
      "canDispatchTo": [
        "safety_governance"
      ],
      "requireReason": true,
      "requireApprovalForExternalSideEffects": true
    },
    "outputStyle": {
      "defaultFormat": "markdown",
      "requireCitationsWhenGrounded": false,
      "preferConcise": false
    },
    "enabled": true
  },
  {
    "id": "executive_assistant",
    "name": "Executive Assistant Agent",
    "description": "Coordinates communication, schedules, and daily briefs.",
    "primaryJobs": [
      "Triage inbox",
      "Resolve schedule conflicts",
      "Prepare meeting context"
    ],
    "preferredModelRole": "chat",
    "fallbackModelRole": "quick",
    "allowedSkillIds": [
      "inbox-triage",
      "schedule-coordinator",
      "meeting-prep-agent",
      "drive-librarian"
    ],
    "preferredSkillIds": [
      "inbox-triage",
      "meeting-prep-agent"
    ],
    "defaultSourceGrounding": {
      "mode": "required",
      "minimumEvidenceCount": 1,
      "allowUnsourcedAnswer": false
    },
    "planningPolicy": {
      "maxPlanDepth": 3,
      "allowSubAgentDispatch": false,
      "allowParallelBranches": true,
      "requireStructuredPlan": true
    },
    "handoffPolicy": {
      "canDispatchTo": [
        "research",
        "knowledge",
        "continuous_improvement"
      ],
      "requireReason": true,
      "requireApprovalForExternalSideEffects": true
    },
    "outputStyle": {
      "defaultFormat": "markdown",
      "requireCitationsWhenGrounded": true,
      "preferConcise": false
    },
    "enabled": true
  },
  {
    "id": "creative_media",
    "name": "Creative Media Agent",
    "description": "Generates and transforms media assets when host tooling is configured.",
    "primaryJobs": [
      "Generate mockups",
      "Transcribe meetings",
      "Narrate content"
    ],
    "preferredModelRole": "chat",
    "fallbackModelRole": "cheap",
    "allowedSkillIds": [
      "mockup-generator",
      "meeting-transcriber",
      "voice-narrator"
    ],
    "preferredSkillIds": [
      "mockup-generator"
    ],
    "defaultSourceGrounding": {
      "mode": "preferred",
      "allowUnsourcedAnswer": true
    },
    "planningPolicy": {
      "maxPlanDepth": 3,
      "allowSubAgentDispatch": false,
      "allowParallelBranches": false,
      "requireStructuredPlan": false
    },
    "handoffPolicy": {
      "canDispatchTo": [
        "research",
        "continuous_improvement"
      ],
      "requireReason": true,
      "requireApprovalForExternalSideEffects": true
    },
    "outputStyle": {
      "defaultFormat": "artifact",
      "requireCitationsWhenGrounded": false,
      "preferConcise": false
    },
    "enabled": true
  },
  {
    "id": "safety_governance",
    "name": "Safety / Governance Agent",
    "description": "Screens content, reviews tool exposure, and enforces approval rules.",
    "primaryJobs": [
      "Assess risk",
      "Vette skills",
      "Escalate policy concerns"
    ],
    "preferredModelRole": "quick",
    "fallbackModelRole": "cheap",
    "allowedSkillIds": [
      "safety-gatekeeper",
      "skill-vetter",
      "prompt-risk-screener",
      "approval-manager"
    ],
    "preferredSkillIds": [
      "safety-gatekeeper"
    ],
    "defaultSourceGrounding": {
      "mode": "preferred",
      "allowUnsourcedAnswer": true
    },
    "planningPolicy": {
      "maxPlanDepth": 2,
      "allowSubAgentDispatch": false,
      "allowParallelBranches": false,
      "requireStructuredPlan": true
    },
    "handoffPolicy": {
      "canDispatchTo": [
        "orchestrator"
      ],
      "requireReason": true,
      "requireApprovalForExternalSideEffects": true
    },
    "outputStyle": {
      "defaultFormat": "json",
      "requireCitationsWhenGrounded": false,
      "preferConcise": true
    },
    "enabled": true
  },
  {
    "id": "product_app",
    "name": "Product / App Agent",
    "description": "Translates skills into dashboard widgets and future action surfaces.",
    "primaryJobs": [
      "Package workflows for UI",
      "Specify widgets",
      "Define app-backed actions"
    ],
    "preferredModelRole": "chat",
    "fallbackModelRole": "quick",
    "allowedSkillIds": [],
    "preferredSkillIds": [],
    "defaultSourceGrounding": {
      "mode": "preferred",
      "allowUnsourcedAnswer": true
    },
    "planningPolicy": {
      "maxPlanDepth": 3,
      "allowSubAgentDispatch": true,
      "allowParallelBranches": true,
      "requireStructuredPlan": true
    },
    "handoffPolicy": {
      "canDispatchTo": [
        "orchestrator",
        "coding",
        "browser_ui"
      ],
      "requireReason": true,
      "requireApprovalForExternalSideEffects": true
    },
    "outputStyle": {
      "defaultFormat": "markdown",
      "requireCitationsWhenGrounded": false,
      "preferConcise": false
    },
    "enabled": true
  },
  {
    "id": "continuous_improvement",
    "name": "Continuous Improvement Agent",
    "description": "Learns from failures, corrections, and recurring patterns without silently changing runtime behavior.",
    "primaryJobs": [
      "Capture corrections",
      "Score workflows",
      "Recommend prompt or policy changes"
    ],
    "preferredModelRole": "cheap",
    "fallbackModelRole": "quick",
    "allowedSkillIds": [
      "self-improving-agent",
      "correction-capture",
      "workflow-evaluator"
    ],
    "preferredSkillIds": [
      "workflow-evaluator"
    ],
    "defaultSourceGrounding": {
      "mode": "required",
      "minimumEvidenceCount": 1,
      "allowUnsourcedAnswer": false
    },
    "planningPolicy": {
      "maxPlanDepth": 3,
      "allowSubAgentDispatch": false,
      "allowParallelBranches": false,
      "requireStructuredPlan": true
    },
    "handoffPolicy": {
      "canDispatchTo": [
        "orchestrator",
        "safety_governance"
      ],
      "requireReason": true,
      "requireApprovalForExternalSideEffects": true
    },
    "outputStyle": {
      "defaultFormat": "json",
      "requireCitationsWhenGrounded": true,
      "preferConcise": true
    },
    "enabled": true
  }
];
