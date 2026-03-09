---
description: Run or manage a bounded iterative loop with persisted state.
agent: loop-orchestrator
model: openai/gpt-5.4
---
Load the `bounded-loop` skill.

Handle the following loop command:

$ARGUMENTS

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
