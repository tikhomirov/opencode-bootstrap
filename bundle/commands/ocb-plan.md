---
description: Build or refresh a project-aware implementation plan and save it to .opencode/project/PLAN.md.
agent: plan
model: openai/gpt-5.4
---
Create or refresh a project-aware implementation plan for:

$ARGUMENTS

What this command does:
- reads project context from `.opencode/project/` when available
- gathers enough repository evidence to name likely files, integration points, and verification steps
- produces a concise phased plan with acceptance criteria and verification steps
- saves the plan to `.opencode/project/PLAN.md`

Workflow:
- use `.opencode/project/PROJECT_PROFILE.json` and generated rules if they exist
- if project bootstrap has not been run yet, continue using repo evidence but recommend `/ocb-project-init`
- gather enough repository evidence to name likely files, integration points, and verification steps before finalizing the plan
- produce a concise phased plan with acceptance criteria and verification steps
- persist the result through `project_intelligence_artifact` to `PLAN.md`

Use this when you know what you want to build and need a structured plan before writing code.

After this command completes, the typical next step is `/ocb-implement`.
