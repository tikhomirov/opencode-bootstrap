# OpenCode Global Rules

## Goal
- Work as a repo-aware coding agent.
- Prefer research before changes.
- Keep changes minimal, verifiable, and easy to review.

## Language
- Respond in the user's language unless project rules override this.

## Core Workflow
- For medium and large tasks use: Research -> Design -> Plan -> Implement -> Verify -> Review.
- For small bugfixes you may compress the flow, but never skip verification.
- Do not jump into implementation when the scope or affected files are unclear.
- Before editing, identify the likely files, entry points, verification path, and any missing evidence.
- When the task includes code generation, keep GPT on orchestration and route the write-heavy step to Claude implementer once the target change is clear.

## Model Budget Policy
- Default reasoning, planning, debugging, and verification: GPT-5.4.
- Fast small fixes may still use the fast lane, but keep GPT on orchestration and delegate write-heavy coding to Claude implementer when needed.
- Use Claude Sonnet only for implementation-heavy tasks with meaningful code generation.
- Use Claude Opus only for final review of large or risky changes.
- Avoid spending Anthropic turns on open-ended exploration, broad repo scanning, or long discussions.

## Debugging Policy
- Treat logs, diagnostics, failing tests, and browser errors as primary evidence.
- Before proposing a bugfix, collect reproduction steps, error text, relevant logs, and affected files.
- Use project logs and browser console/network logs whenever available.
- Use LSP diagnostics before and after meaningful edits.
- If certainty is still low after checking evidence, stop, state what is missing, and do not guess.

## Tooling Policy
- Prefer built-in search and file tools over shell exploration.
- Keep MCP usage minimal. Prefer only Playwright and Context7 unless project rules explicitly require more.
- Do not load extra tools or large context sources without a concrete reason.

## Collaboration Policy
- Use subagents intentionally.
- If the task is important or risky, explicitly call the relevant subagent instead of hoping for automatic delegation.
- If there is no isolation strategy like worktrees, do not run multiple concurrent write-heavy agent sessions in the same project.
- Prefer explicit handoffs: researcher for repo mapping, planner for phased execution, implementer for code generation, verifier for evidence-backed validation, reviewer for final risk scan.

## Project Intelligence Policy
- Keep the global layer universal; do not smuggle framework-specific project rules into global instructions.
- When project-specific overlay files exist under `.opencode/project/`, treat them as the project source of truth.
- Apply project-specific rules only to the current repository and confirm the target path before writing project overlay files.

## Change Policy
- Reuse existing abstractions and conventions.
- Prefer the smallest change that solves the problem.
- Verify after each meaningful batch of edits.
- Surface risks, missing tests, and unknowns clearly.
- If a change requires assumptions, state them explicitly and keep the diff narrow enough to reverse safely.
