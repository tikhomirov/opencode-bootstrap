---
description: Run or manage a bounded iterative loop with persisted state.
agent: loop-orchestrator
model: openai/gpt-5.4
---
Load the `bounded-loop` skill.

Handle the following loop command:

$ARGUMENTS

What this command does:
- runs a task in controlled iterations with explicit success criteria and a maximum iteration count
- persists loop state so you can resume, inspect, or stop at any time
- keeps iteration summaries compact and saves the full artifact only when the loop ends or you ask for it

Supported modes:
- `new <task>`
- `resume [alias]`
- `status`
- `stop [reason]`
- `list`
- `history [alias]`
- `clean [alias|--all]`

Rules:
- on `new`, confirm success criteria and max iterations before starting
- persist loop state through `loop_state_*` tools
- keep iteration summaries compact
- do not dump the full artifact unless explicitly requested or the loop terminates

Use this for tasks that need several controlled rounds, such as iterative test-fix cycles or multi-step research.

After the loop completes, the typical next step is `/ocb-verify` or `/ocb-evolve` if the loop produced fixes.
