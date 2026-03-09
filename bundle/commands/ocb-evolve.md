---
description: Turn accumulated bug-fix patches into learned project rules.
agent: project-evolver
model: openai/gpt-5.4
---
Load the `evolution-from-patches` skill.

Analyze the current project's patch history and evolve the project guidance.

Workflow:
- read `.opencode/project/patches/` if present
- identify recurring prevention points and recurring failure modes
- update `.opencode/project/LEARNED_RULES.generated.md` through `project_intelligence_artifact`
- write an evolution note under `.opencode/project/evolutions/`
- keep learned rules concrete, short, and specific to the project
