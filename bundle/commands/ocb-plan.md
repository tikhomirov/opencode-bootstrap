---
description: Build or refresh a project-aware implementation plan and save it into the repository.
agent: plan
model: openai/gpt-5.4
---
Create or refresh a project-aware implementation plan for:

$ARGUMENTS

Workflow:
- use `.opencode/project/PROJECT_PROFILE.json` and generated rules if they exist
- if project bootstrap has not been run yet, continue using repo evidence but recommend `/ocb-project-init`
- produce a concise phased plan with acceptance criteria and verification steps
- persist the result through `project_intelligence_artifact` to `PLAN.md`
