---
description: Explore options, trade-offs, and requirements using the current project overlay when available.
agent: plan
model: openai/gpt-5.4
---
Investigate the following topic in exploration mode:

$ARGUMENTS

Workflow:
- if `.opencode/project/PROJECT_PROFILE.json` or `.opencode/project/PROJECT_RULES.generated.md` exists, use them as project context
- explore options, constraints, trade-offs, and unknowns
- do not implement code in this mode unless the user explicitly asks
- if the user asks to persist the result, save it through `project_intelligence_artifact` to `RESEARCH.md`
