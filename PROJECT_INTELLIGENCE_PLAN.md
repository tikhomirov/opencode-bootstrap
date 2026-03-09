# Project Intelligence Plan

## Goal

Upgrade `opencode-bootstrap` from a global OpenCode baseline into a ready-to-use developer intelligence layer that:

- improves OpenCode globally without hardcoding language/framework stacks into the global layer;
- bootstraps project-specific intelligence through an interview-driven workflow;
- materializes the result into project artifacts instead of leaving it inside chat history;
- adds bounded loop workflows for complex iterative work;
- adds a learning loop so bug fixes gradually improve future agent behavior;
- keeps Linux, macOS, and WSL support;
- avoids `git worktree` dependency and assumes one write-heavy agent per project at a time.

## Architectural Decision

The system uses four layers.

### 1. Global baseline

Lives in the installed global OpenCode config and stays universal.

Contains:

- model routing
- global agents
- global commands
- global skills
- global MCP/tool policy
- global debugging discipline

Does not contain:

- framework-specific project rules
- language-specific project conventions
- project-local commands

### 2. Project bootstrap wizard

Entry point for project-level setup.

Responsibilities:

- inspect the current repository
- ask follow-up questions when repo evidence is insufficient
- capture stack, versions, tools, workflow, and verification preferences
- generate project overlay artifacts

### 3. Project overlay

Materialized project-specific intelligence, written into the current repository.

Primary artifacts:

```text
.opencode/project/
  PROJECT_PROFILE.json
  PROJECT_RULES.generated.md
  LEARNED_RULES.generated.md
  PLAN.md
  RESEARCH.md
  VERIFY.md
  patches/
  evolutions/
  loops/
```

Root-level integration:

- project-local `opencode.json` includes generated instructions from `.opencode/project/`
- no requirement to overwrite project `AGENTS.md`

### 4. Loop and learning system

Adds bounded iterative workflows and project learning artifacts.

Loop artifacts:

```text
.opencode/project/loops/current.json
.opencode/project/loops/<alias>/run.json
.opencode/project/loops/<alias>/history.jsonl
.opencode/project/loops/<alias>/artifact.md
```

Learning artifacts:

```text
.opencode/project/patches/*.md
.opencode/project/evolutions/*.md
```

## What We Borrow from AI Factory

### Adopt

- command-driven UX
- artifact-driven workflow
- project configuration as a first-class workflow
- explicit persisted plan/research/fix artifacts
- bounded loop with state on disk and resume support
- learning loop: fix -> patch -> evolve
- read-only verification gates

### Do not copy directly

- large preset catalogs as primary UX
- worktree-oriented parallel workflow
- marketplace/extensions as required first-version behavior
- a large number of commands without a tight orchestration model

## Final Product Shape

The final product should give the user:

- a stronger global OpenCode baseline;
- a project bootstrap command that understands the current repo and asks targeted questions;
- generated project rules that stay in the project and can be committed;
- explicit commands for explore, grounded analysis, planning, implementation, verification, fixing, evolving, and looping;
- learning from bug-fix history;
- a clear and safe target-project selection workflow.

## Commands to Add

Global commands to install with the bundle:

- `/ocb-project-init`
- `/ocb-explore`
- `/ocb-grounded`
- `/ocb-plan`
- `/ocb-implement`
- `/ocb-verify`
- `/ocb-fix`
- `/ocb-evolve`
- `/ocb-loop`

## Agents to Add

- `project-bootstrapper`
- `grounded-researcher`
- `loop-orchestrator`
- `project-evolver`

## Skills to Add

- `project-bootstrap-wizard`
- `grounded-analysis`
- `project-overlay-generation`
- `fix-patch-capture`
- `evolution-from-patches`
- `bounded-loop`

## Tools to Add

### `project_intelligence_*`

Purpose:

- detect project root and local overlay status
- apply `PROJECT_PROFILE.json`
- write generated rules
- update local `opencode.json` instructions safely
- persist workflow artifacts like `PLAN.md`, `RESEARCH.md`, `VERIFY.md`
- capture bug-fix patches
- update learned rules

### `loop_state_*`

Purpose:

- create loop run state
- read loop status
- update loop run state
- write artifact content
- append history events
- stop and clean loop runs safely

## Project Target Selection

Project-specific rules must never be applied silently to the wrong repo.

Selected design:

- target project is the current OpenCode session directory / repository root
- `/ocb-project-init` first detects the target root
- before writing anything, it explicitly asks the user to confirm the detected path
- if the path is wrong, the command aborts and the user reruns OpenCode from the correct project

Recommended usage:

```bash
cd /path/to/project
opencode
/ocb-project-init
```

Alternative:

```bash
opencode /path/to/project
/ocb-project-init
```

No cross-project writes are allowed by design.

## Questions the Wizard Must Ask

The wizard should infer what it can from the repository first, then ask only targeted follow-up questions.

Core dimensions:

- primary languages and versions
- backend framework and version
- frontend/UI stack
- testing stack
- CI system
- runtime and environment (Docker, local, WSL, etc.)
- package/build tools
- quality tools
- repo shape (single app, monorepo, plugin, package)
- verification strictness
- debugging preferences
- docs expectations
- security or destructive-action sensitivity

Answers may be free-form. The system should normalize them into a structured project profile.

## Files to Generate Per Project

### `PROJECT_PROFILE.json`

Machine-friendly source of truth for project specifics.

Contains:

- detected repo traits
- normalized stack information
- quality and workflow preferences
- canonical commands
- risk preferences

### `PROJECT_RULES.generated.md`

Human-readable project instructions used by OpenCode in that repo.

Contains:

- stack-specific constraints
- coding/testing/verification expectations
- canonical commands
- project debugging rules
- explicit compatibility expectations

### `LEARNED_RULES.generated.md`

Incrementally improved project-level guidance derived from patch history.

### `PLAN.md`, `RESEARCH.md`, `VERIFY.md`

Workflow artifacts created by project-specific commands.

## Loop Design

Loop is included in the first release, but stays bounded and explicit.

Supported flow:

1. `PLAN`
2. `PRODUCE`
3. `VERIFY`
4. `CRITIQUE`
5. `REFINE`

Properties:

- explicit max iterations
- explicit success criteria confirmation before start
- on-disk persistence
- compact iteration summaries
- stop reasons:
  - threshold reached
  - no major blockers
  - iteration limit
  - user stop
  - stagnation

## Learning Design

### `/ocb-fix`

Should:

- investigate bug using evidence
- fix or plan fix
- capture a patch artifact with:
  - problem
  - root cause
  - solution
  - prevention
  - tags

### `/ocb-evolve`

Should:

- read accumulated patches
- identify recurring prevention rules
- update `LEARNED_RULES.generated.md`
- write an evolution log into `.opencode/project/evolutions/`

## Implementation Scope

This is a single implementation milestone, but internally broken into batches for safe delivery.

### Batch 1 - Foundations

- add project intelligence plan document
- add new commands directory to bundle
- add new agents
- add new skills
- add new tools
- add manifest/checksum coverage

### Batch 2 - Project overlay engine

- implement project root detection
- implement project profile application
- implement generated rules writing
- implement local `opencode.json` instruction merge
- implement workflow artifact writing helpers

### Batch 3 - Wizard and project workflows

- implement `/ocb-project-init`
- implement `/ocb-explore`
- implement `/ocb-grounded`
- implement `/ocb-plan`
- implement `/ocb-implement`
- implement `/ocb-verify`

### Batch 4 - Fix/evolve/loop

- implement patch capture flow
- implement evolve flow and learned rules update
- implement bounded loop state and command workflow

### Batch 5 - Docs and verification

- document target-project selection clearly in both README files
- update repository layout docs
- update CI and bootstrap verification if needed
- regenerate checksums
- run local smoke tests

## Acceptance Criteria

The implementation is successful when:

- global bootstrap stays universal and does not become a stack-rule dump;
- `/ocb-project-init` can configure the current repo through an interview workflow;
- target project path is explicitly confirmed before project writes happen;
- project-specific intelligence is persisted under `.opencode/project/`;
- local `opencode.json` is updated to include generated project instructions safely;
- `/ocb-fix` creates patch artifacts;
- `/ocb-evolve` updates learned project rules from patch history;
- `/ocb-loop` can create, resume, inspect, and stop bounded loops;
- README explains exactly how the user chooses the project to configure;
- bootstrap verification and checksums remain green.

## Non-Goals for This Milestone

- native Windows support
- worktree-based parallel workflows
- marketplace/extension ecosystem
- giant preset catalogs of frameworks and stacks
- remote skill installation

## Expected User Experience

### Global setup

```bash
git clone <repo>
cd opencode-bootstrap
./bootstrap.sh
```

### Project setup

```bash
cd /path/to/project
opencode
/ocb-project-init
```

### Daily usage

```text
/ocb-explore ...
/ocb-grounded ...
/ocb-plan ...
/ocb-implement
/ocb-verify
/ocb-fix ...
/ocb-evolve
/ocb-loop new ...
```
