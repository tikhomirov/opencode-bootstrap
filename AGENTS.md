# AGENTS.md

## Purpose
- This repository ships an OpenCode bootstrap bundle, not a conventional app or library.
- The primary deliverable is `bootstrap.sh` plus the curated payload under `bundle/`.
- Optimize for reproducibility, auditability, and safe local installation on Linux, macOS, and WSL.
- Keep changes minimal, reviewable, and tightly scoped.

## Rule Sources
- Repo-specific instructions live in this file.
- Shipped global agent rules live in `bundle/AGENTS.md`.
- Shipped prompts, agents, and commands live in `bundle/prompts/*.md`, `bundle/agents/*.md`, and `bundle/commands/*.md`.
- No `.cursorrules`, `.cursor/rules/`, or `.github/copilot-instructions.md` files were found.

## Working Model
- Follow: Research -> Design -> Plan -> Implement -> Verify -> Review for non-trivial changes.
- For small fixes, compress the flow, but still verify before finishing.
- Read the affected scripts, bundle files, and CI workflow before editing, and prefer the smallest safe change.
- Treat `.opencode/project/` as local repo intelligence, not shipped bundle content.

## Repository Map
- `bootstrap.sh`: main installer, dependency bootstrap, verification entry point, and promotion flow.
- `scripts/verify.sh`: thin wrapper around `./bootstrap.sh --verify-only`.
- `scripts/generate-checksums.sh`: regenerates or checks `bundle/checksums.txt`.
- `bundle/`: shipped runtime payload including config, prompts, commands, agents, skills, and tools.
- `bundle/tools/*.ts`: custom tool implementations shipped inside the bundle.
- `bundle/opencode.json`: shipped runtime configuration and MCP wiring.
- `.github/workflows/ci.yml`: source of truth for automated verification and platform coverage.

## Build, Lint, and Test Commands
- There is no normal application build step and no dedicated lint tool like ESLint, Ruff, or ShellCheck.
- Syntax validation is POSIX shell parsing via `sh -n`, and the main verification surface is checksum validation plus disposable bootstrap smoke tests.

## Core Commands
- Make scripts executable once in a fresh clone: `chmod +x bootstrap.sh scripts/verify.sh scripts/generate-checksums.sh`
- Show installer options: `./bootstrap.sh --help`
- Dry-run install: `./bootstrap.sh --dry-run --target-dir /tmp/opencode-bootstrap-dry-run`
- Disposable install: `./bootstrap.sh --target-dir /tmp/opencode-bootstrap-test --force --skip-backup`
- Verify-only run: `./bootstrap.sh --verify-only --target-dir /tmp/opencode-bootstrap-test`
- Verify wrapper: `./scripts/verify.sh --target-dir /tmp/opencode-bootstrap-test`
- Check bundle checksums: `./scripts/generate-checksums.sh --check`
- Regenerate bundle checksums: `./scripts/generate-checksums.sh`

## Syntax Checks
- `sh -n bootstrap.sh`
- `sh -n scripts/verify.sh`
- `sh -n scripts/generate-checksums.sh`

## CI-Equivalent Local Verification
```bash
sh -n bootstrap.sh
sh -n scripts/verify.sh
sh -n scripts/generate-checksums.sh
./scripts/generate-checksums.sh --check
./bootstrap.sh --dry-run --target-dir /tmp/opencode-bootstrap-dry-run
./bootstrap.sh --target-dir /tmp/opencode-bootstrap-test --force --skip-backup
./scripts/verify.sh --target-dir /tmp/opencode-bootstrap-test
TARGET="/tmp/opencode-bootstrap-test"
cd "$TARGET"
OPENCODE_CONFIG="$TARGET/opencode.json" OPENCODE_CONFIG_DIR="$TARGET" opencode serve --port 4110 >/tmp/opencode-bootstrap-serve.log 2>&1 &
SERVER_PID=$!
sleep 5
curl --noproxy '*' -fsS "http://127.0.0.1:4110/experimental/tool/ids" | tee /tmp/opencode-bootstrap-tool-ids.json
kill "$SERVER_PID"
wait "$SERVER_PID" 2>/dev/null || true
grep -q 'project_intelligence_status' /tmp/opencode-bootstrap-tool-ids.json
grep -q 'project_intelligence_apply' /tmp/opencode-bootstrap-tool-ids.json
grep -q 'loop_state_start' /tmp/opencode-bootstrap-tool-ids.json
grep -q 'loop_state_status' /tmp/opencode-bootstrap-tool-ids.json
```

## Single-Test Guidance
- There is no unit-test framework, no `package.json`, no `*test*` or `*spec*` suite, and no true single-test command in this repo.
- The closest equivalent is to run the narrowest verification command that exercises the changed surface.
- For shell syntax only: `sh -n path/to/script.sh`
- For checksum logic only: `./scripts/generate-checksums.sh --check`
- For installer flow without writes: `./bootstrap.sh --dry-run --target-dir /tmp/<name>`
- For verification logic only: `./bootstrap.sh --verify-only --target-dir /tmp/<name>`
- For end-to-end bootstrap behavior: `./bootstrap.sh --target-dir /tmp/<name> --force --skip-backup`

## Verification by Change Type
- `bootstrap.sh` changed: run syntax checks, dry-run install, and disposable install.
- `scripts/verify.sh` changed: run syntax checks plus `./scripts/verify.sh --target-dir /tmp/opencode-bootstrap-test`.
- `scripts/generate-checksums.sh` changed: run syntax checks plus `./scripts/generate-checksums.sh --check`.
- Anything under `bundle/` changed: regenerate `bundle/checksums.txt`, run disposable install plus `./scripts/verify.sh`, and include the CI-equivalent custom tool smoke test when `bundle/tools/*.ts` or `bundle/opencode.json` changed.

## Change Expectations
- Treat `bundle/` as shipped artifact content.
- If the shipped file set changes, update `bundle/MANIFEST.txt`.
- If you modify anything under `bundle/`, regenerate `bundle/checksums.txt`.
- If shipped bundle behavior changes materially, review whether `bundle/VERSION` should be bumped.
- Preserve installer idempotence, path safety, and backup protections; test against disposable directories under `/tmp`.

## Formatting and File Conventions
- Follow `.editorconfig`: UTF-8, LF, final newline, spaces, and 2-space indentation for `*.sh`, `*.md`, and `*.txt`.
- Use ASCII by default.
- Match the surrounding file style instead of reformatting unrelated sections.

## Shell Style
- Write POSIX `sh`, not Bash-specific syntax, unless the file already requires something else.
- Start shell scripts with `#!/bin/sh` and `set -eu`.
- Quote variable expansions unless unquoted expansion is clearly intended.
- Prefer helper functions for repeated behavior, use `case` for branching, and `command -v` for capability checks.
- Keep globals in uppercase snake case.
- Keep function names in lowercase snake case.
- Follow the existing `log`, `warn`, and `die` pattern for user-facing messages.
- Fail fast with actionable errors instead of silently continuing.

## TypeScript Style in `bundle/tools/`
- Use ESM with top-level `import` statements.
- Prefer `node:` imports for Node built-ins.
- Match the existing no-semicolon style.
- Prefer `async`/`await` over raw promise chains and use small helpers to keep tool `execute` handlers focused.
- Write JSON files with `JSON.stringify(value, null, 2)` plus a trailing newline.
- Validate filesystem paths and user input before writing.

## Imports and Dependencies
- Keep imports grouped at the top of the file.
- Import only what the file uses.
- Prefer built-in Node modules and existing utilities before introducing new dependencies or abstractions.

## Types and Data Handling
- Prefer explicit TypeScript aliases for JSON-like data passed through tools.
- Narrow unknown input before using it, and validate that parsed JSON has the expected shape.
- Avoid changing serialized field names unless the task explicitly requires it.

## Naming Conventions
- Shell variables: uppercase snake case for globals, lowercase snake case for locals when practical.
- Shell functions: lowercase snake case.
- TypeScript functions and variables: camelCase.
- Type aliases and exported tool bindings: PascalCase for types, concise lower-case export names matching existing tool patterns.
- Filenames: keep existing naming conventions; do not rename shipped files without strong reason.

## Error Handling and Safety
- Throw explicit `Error` values with actionable messages in TypeScript.
- In shell, use `die` for hard failures and `warn` for non-fatal conditions.
- Do not swallow errors unless there is a clear fallback path.
- Validate target paths carefully; this repo intentionally blocks unsafe install destinations.
- Do not weaken verification, backup, or path-safety logic without strong justification.

## Editing Guidance
- Read `.github/workflows/ci.yml` before changing verification expectations.
- Keep diffs narrow and easy to audit.
- Preserve user changes outside the scoped fix.
- Avoid speculative refactors in shipped bundle files.
- If a required verification step cannot be run locally, say so explicitly.

## Practical Advice for Agents
- Start from the repo root so relative paths in scripts behave as expected.
- Prefer `--target-dir /tmp/<name>` for any install or verify smoke test.
- When in doubt, mirror CI behavior from `.github/workflows/ci.yml` rather than inventing a new workflow.
