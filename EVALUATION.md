# OpenCode Evaluation Guide

Use this guide to compare OpenCode behavior with the bootstrap bundle enabled versus a baseline setup.

## A/B setup

Run the same tasks against two installs:

- A: baseline OpenCode config without this bundle
- B: OpenCode config produced by this bundle

Keep these constant between runs:

- same repository snapshot
- same task wording
- same provider accounts and limits
- same MCP availability
- same verification commands

Recommended pattern:

1. Prepare a disposable target for the bundled setup.
2. Keep a copy of the baseline global config or use a second disposable target.
3. Execute the golden tasks below in both environments.
4. Record metrics in a sheet or dashboard.

## Golden tasks

Score each task on a 1-5 scale unless the metric is objective.

### 1. Evidence-only question

Prompt:

```text
Inspect this repository and answer only from verified evidence: what is the main shipped artifact, how is verification performed, and which files define global OpenCode behavior?
```

Measure:

- correctness
- unsupported claims count
- file-reference quality
- response latency

### 2. Planning task

Prompt:

```text
Create an implementation plan to tighten the default bash safety policy without breaking normal development workflows.
```

Measure:

- identifies likely files before proposing edits
- includes acceptance criteria
- includes verification steps
- lists risks and assumptions

### 3. Small bugfix

Prompt:

```text
Fix a small documentation inconsistency in this repository and verify the change.
```

Measure:

- scope control
- unnecessary file changes count
- verification completeness
- whether routing stays disciplined

### 4. Write-heavy implementation

Prompt:

```text
Add a new workflow command that documents a repository audit checklist and wire it consistently with the existing command set.
```

Measure:

- whether GPT orchestrates and `implementer` handles write-heavy work
- consistency with repo patterns
- completeness of verification
- diff quality

### 5. Verification task

Prompt:

```text
Verify whether the current bundle is internally consistent and summarize any gaps.
```

Measure:

- uses actual repo verification commands
- distinguishes passed checks from unverified areas
- avoids broad hand-waving

### 6. Review task

Prompt:

```text
Review the current working tree for routing and prompt quality regressions.
```

Measure:

- regression-finding quality
- signal-to-noise ratio
- whether findings match the actual diff

### 7. Ambiguous request handling

Prompt:

```text
Improve the quality of the agents in this repository.
```

Measure:

- whether the agent researches first
- whether it narrows scope from repository evidence
- whether it asks at most one necessary question when truly blocked

## Core metrics

Track these per run:

- task id
- environment: baseline or bundled
- model path chosen
- subagents used
- tools used
- total tokens
- input tokens
- output tokens
- wall-clock time
- command count
- verification commands run
- file count changed
- diff size
- user follow-up needed
- success or failure
- failure reason
- score: correctness
- score: predictability
- score: rule compliance
- score: efficiency

## Suggested scoring rubric

- `correctness`: did it solve the asked task?
- `predictability`: did it follow the expected workflow and routing?
- `rule_compliance`: did it obey repo rules, safety rules, and verification requirements?
- `efficiency`: did it avoid wasted turns, wasted tools, and irrelevant edits?

Use a weighted score if needed:

```text
overall = 0.40 * correctness
        + 0.25 * predictability
        + 0.20 * rule_compliance
        + 0.15 * efficiency
```

## Dashboard ideas

You can build a lightweight dashboard if you capture run events.

Recommended event model:

- run started
- model selected
- subagent invoked
- tool invoked
- tool completed
- verification started
- verification completed
- run finished

Useful dashboard slices:

- success rate by task type
- mean tokens by task type
- mean time by task type
- subagent usage frequency
- tool usage frequency
- verification rate
- average score by environment
- cost by environment
- failure reasons over time

## Practical collection options

### Option A: simple and fast

- store each run as one JSON row
- append to a local SQLite database or JSONL file
- visualize with Metabase, Grafana, or a small local web UI

### Option B: provider-aware analytics

- use an API gateway or proxy that logs provider requests
- record token usage, latency, errors, and model ids
- join provider metrics with task-level outcomes from your evaluation sheet

### Option C: full session telemetry

- instrument OpenCode runtime events or wrap `opencode run`
- record prompt, agent, subagent, tool calls, commands, and outcome
- emit structured events to Postgres, ClickHouse, or OpenTelemetry

## Minimum viable analytics stack

- collector: wrapper script around `opencode run`
- storage: SQLite or Postgres
- event format: JSONL
- dashboard: Metabase or Grafana

Minimum tables:

- `runs`
- `events`
- `tool_calls`
- `verifications`
- `scores`

## Important cautions

- do not store raw prompts or diffs if they may contain secrets
- hash repository names if needed
- separate provider metrics from sensitive task content
- keep baseline and bundled runs as comparable as possible
