---
description: Verify implementation against the current plan, project rules, logs, diagnostics, and tests.
agent: build
model: openai/gpt-5.4
---
Verify the current implementation.

Workflow:
- read `.opencode/project/PLAN.md`, `.opencode/project/PROJECT_RULES.generated.md`, and `.opencode/project/LEARNED_RULES.generated.md` when present
- compare implementation against plan requirements and project constraints
- use tests, logs, browser evidence, diagnostics, and build/lint feedback as needed
- persist a compact verification summary through `project_intelligence_artifact` to `VERIFY.md`
- if high-risk gaps remain, recommend `@reviewer` or `@final-reviewer`
