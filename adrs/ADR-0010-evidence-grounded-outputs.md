# ADR 0010-evidence-grounded-outputs

## Title
Require evidence-grounded outputs for research and knowledge workflows

## Status
Accepted

## Context
Research, knowledge, and executive-assistant outputs often depend on external or private sources. The spec also emphasizes source grounding and evidence metadata.

## Decision
Normalize evidence references and use grounded answer envelopes for relevant skills. When evidence is required, outputs must preserve source references and freshness metadata.

## Consequences
- Improves trustworthiness and auditability.
- Supports future evaluations and correction analysis.
- Adds additional storage and response-shaping requirements.
