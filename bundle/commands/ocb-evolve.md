---
description: Turn accumulated bug-fix patches into stronger learned project rules.
agent: project-evolver
model: openai/gpt-5.4
---
Load the `evolution-from-patches` skill.

Analyze the current project's patch history and evolve the project guidance.

What this command does:
- reads past fix patches from `.opencode/project/patches/`
- identifies recurring failure modes and prevention points
- updates `.opencode/project/LEARNED_RULES.generated.md` with stronger project-specific rules
- writes an evolution note to `.opencode/project/evolutions/`

Workflow:
- read `.opencode/project/patches/` if present
- identify recurring prevention points and recurring failure modes
- update `.opencode/project/LEARNED_RULES.generated.md` through `project_intelligence_artifact`
- write an evolution note under `.opencode/project/evolutions/`
- keep learned rules concrete, short, and specific to the project

Run this after several `/ocb-fix` cycles to strengthen the project rules so the same mistakes are less likely to recur.

After this command completes, the typical next step is `/ocb-plan <next task>` with the improved rules already in effect.
