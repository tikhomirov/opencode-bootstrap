---
description: Set up project-specific OpenCode intelligence for the current repository.
agent: project-bootstrapper
model: openai/gpt-5.4
---
Load the `project-bootstrap-wizard` and `project-overlay-generation` skills.

What this command does:
- inspects the current repository and infers as much as possible from files and structure
- asks a short set of follow-up questions to capture workflow preferences
- generates project-specific rules and a structured project profile
- writes all artifacts under `.opencode/project/` in the current repository
- updates the local `opencode.json` so generated rules are loaded automatically

Workflow:
- detect the current repository through `project_intelligence_status`
- show the detected target path and ask for explicit confirmation before writing anything
- ask only the questions needed to remove ambiguity or capture workflow preferences
- normalize the result into a structured project profile
- generate concise but strong project-specific rules
- persist the result with `project_intelligence_apply`

Run this once per repository before using other `/ocb-*` commands.

After this command completes, the typical next step is `/ocb-plan <task>`.

Important:
- apply project rules only to the confirmed current repository
- write project artifacts only under `.opencode/project/`
- if the repository already has a project overlay, ask whether to refresh it
