---
description: Fix a bug with evidence-first debugging and persist a reusable patch artifact.
agent: fast
model: openai/gpt-5.4
---
Load the `fix-patch-capture` skill.

Fix the following bug or issue:

$ARGUMENTS

What this command does:
- gathers evidence first: reproduction steps, error text, logs, diagnostics, tests, browser evidence
- applies the smallest correct fix
- saves a reusable patch note to `.opencode/project/patches/` so the fix can inform future project rules

Workflow:
- gather evidence first: reproduction steps, error text, logs, diagnostics, tests, browser evidence
- apply the smallest correct fix
- if the issue is too risky or broad for a narrow fix, say so and recommend `/ocb-plan`
- after the fix, capture a reusable project patch through `project_intelligence_patch`

Use this instead of `/ocb-plan` when something is already broken and needs debugging before a fix.

After this command completes, the typical next step is `/ocb-verify`.
