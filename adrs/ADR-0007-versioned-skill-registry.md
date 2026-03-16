# ADR 0007-versioned-skill-registry

## Title
Treat skills as versioned products, not loose prompts

## Status
Accepted

## Context
The design depends on many reusable workflows across agent profiles, and the uploaded skill catalog emphasizes clear naming, metadata, governance, and evidence basis.

## Decision
Represent every built-in and installed skill as a versioned manifest with description, use cases, examples, evidence, tools, permissions, and output contracts.

## Consequences
- Improves discoverability, vetting, and reuse.
- Enables manifest linting and registry UX.
- Adds metadata authoring overhead for every new skill.
