---
description: Get a strict evidence-only answer from the repository with no guessing.
agent: grounded-researcher
model: openai/gpt-5.4
---
Load the `grounded-analysis` skill.

Answer the following only from verified evidence:

$ARGUMENTS

What this command does:
- answers only from repository evidence, diagnostics, logs, tests, and explicit command output
- stops with `INSUFFICIENT INFORMATION` when the evidence is incomplete
- saves findings to `.opencode/project/RESEARCH.md` if the user asks to persist them

Rules:
- prefer repository evidence, diagnostics, logs, tests, and explicit command output
- if certainty is below 100/100, stop with `INSUFFICIENT INFORMATION` and list the missing evidence
- if the user asks to persist findings, save them through `project_intelligence_artifact` to `RESEARCH.md`

Use this when you want a factual answer from the codebase, not a plan or an implementation.
