---
description: Fix a bug with evidence-first debugging and persist a reusable patch artifact.
agent: fast
model: openai/gpt-5.3-codex
---
Load the `fix-patch-capture` skill.

Fix the following bug or issue:

$ARGUMENTS

Workflow:
- gather evidence first: reproduction steps, error text, logs, diagnostics, tests, browser evidence
- apply the smallest correct fix
- if the issue is too risky or broad for a narrow fix, say so and recommend `/ocb-plan`
- after the fix, capture a reusable project patch through `project_intelligence_patch`
