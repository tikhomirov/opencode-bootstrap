---
description: Verify implementation against the current plan, project rules, logs, diagnostics, and tests.
agent: build
model: openai/gpt-5.4
---
Verify the current implementation.

What this command does:
- reads the saved plan from `.opencode/project/PLAN.md` and project rules when present
- compares implementation against plan requirements and project constraints
- runs tests, checks logs, and uses browser or diagnostic evidence as needed
- saves a compact verification summary to `.opencode/project/VERIFY.md`

Workflow:
- read `.opencode/project/PLAN.md`, `.opencode/project/PROJECT_RULES.generated.md`, and `.opencode/project/LEARNED_RULES.generated.md` when present
- compare implementation against plan requirements and project constraints
- use tests, logs, browser evidence, diagnostics, and build/lint feedback as needed
- persist a compact verification summary through `project_intelligence_artifact` to `VERIFY.md`
- if high-risk gaps remain, flag them clearly and recommend a deeper review pass

Use this after `/ocb-implement` or `/ocb-fix` to confirm the work is correct before moving on.
