---
description: Execute the current saved plan with project-aware rules and verification discipline.
agent: build
model: openai/gpt-5.4
---
Implement the current project plan.

What this command does:
- reads the saved plan from `.opencode/project/PLAN.md` when present
- applies project-specific rules from `.opencode/project/PROJECT_RULES.generated.md` and `.opencode/project/LEARNED_RULES.generated.md`
- makes code changes in phases, verifying after each meaningful batch

Workflow:
- read `.opencode/project/PLAN.md` if present; if no saved plan exists, ask the user to run `/ocb-plan <task>` first before proceeding, unless they explicitly confirm they want to infer from the current conversation
- respect `.opencode/project/PROJECT_RULES.generated.md` and `.opencode/project/LEARNED_RULES.generated.md` when available
- use `@implementer` for code generation and substantial refactors
- verify after each meaningful batch using tests, logs, diagnostics, or browser evidence as appropriate
- keep the user informed about plan progress without dumping huge diffs

Use this when the plan is saved and you are ready to make code changes. The recommended beginner path is always `/ocb-plan <task>` first, then `/ocb-implement`.

After this command completes, the typical next step is `/ocb-verify`.
