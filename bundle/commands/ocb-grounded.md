---
description: Produce an evidence-only answer with no guessing.
agent: grounded-researcher
model: openai/gpt-5.4
---
Load the `grounded-analysis` skill.

Answer the following only from verified evidence:

$ARGUMENTS

Rules:
- prefer repository evidence, diagnostics, logs, tests, and explicit command output
- if certainty is below 100/100, stop with `INSUFFICIENT INFORMATION` and list the missing evidence
- if the user asks to persist findings, save them through `project_intelligence_artifact` to `RESEARCH.md`
