---
description: Execute the current project plan with project-aware rules and verification discipline.
agent: build
model: openai/gpt-5.4
---
Implement the current project plan.

Workflow:
- read `.opencode/project/PLAN.md` if present; otherwise infer the next step from the current conversation
- respect `.opencode/project/PROJECT_RULES.generated.md` and `.opencode/project/LEARNED_RULES.generated.md` when available
- for implementation-heavy code blocks, use `@implementer` instead of spending many GPT turns on raw code generation
- verify after each meaningful batch using tests, logs, diagnostics, or browser evidence as appropriate
- keep the user informed about plan progress without dumping huge diffs
