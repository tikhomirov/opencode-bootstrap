---
description: Bootstrap project-specific OpenCode intelligence for the current repository.
agent: project-bootstrapper
model: openai/gpt-5.4
---
Load the `project-bootstrap-wizard` and `project-overlay-generation` skills.

Task:
- detect the current repository through `project_intelligence_status`
- explicitly confirm the detected target path with the user before writing anything
- inspect the repository first and infer as much as possible from files and structure
- ask only the follow-up questions needed to remove ambiguity or capture workflow preferences
- normalize the result into a structured project profile
- generate concise but strong project-specific rules
- persist the result with `project_intelligence_apply`

Important:
- apply project rules only to the confirmed current repository
- write project artifacts only under `.opencode/project/`
- if the repository already has a project overlay, ask whether to refresh it
