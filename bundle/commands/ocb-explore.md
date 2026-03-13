---
description: Explore options, trade-offs, and requirements before committing to a plan.
agent: plan
model: openai/gpt-5.4
---
Investigate the following topic in exploration mode:

$ARGUMENTS

What this command does:
- uses project context from `.opencode/project/` when available
- explores options, constraints, trade-offs, and unknowns without writing code
- if you ask to save the result, writes research notes to `.opencode/project/RESEARCH.md`

Workflow:
- if `.opencode/project/PROJECT_PROFILE.json` or `.opencode/project/PROJECT_RULES.generated.md` exists, use them as project context
- explore options, constraints, trade-offs, and unknowns
- do not implement code in this mode unless the user explicitly asks
- if the user asks to persist the result, save it through `project_intelligence_artifact` to `RESEARCH.md`

Use this when you are not yet ready to commit to a solution.

After this command completes, the typical next step is `/ocb-plan <task>`.
