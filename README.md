# OpenCode Bootstrap

Portable bootstrap kit for deploying a curated global OpenCode configuration on Linux, macOS, and WSL.

[Русская версия README](./README.ru.md)

This repository now installs not only a stronger global OpenCode baseline, but also a project bootstrap workflow that can generate project-specific OpenCode intelligence from the current repository and a short interview.

## What this repository does

This repository installs a ready-to-use global OpenCode setup based on the workflow we designed:

- repo-aware daily work with `build`
- safe planning-first mode with `plan`
- fast bugfix lane with `fast`
- deep feature lane with `deep`
- GPT-first routing for research, design, planning, verification, and review
- Anthropic usage only where it makes sense:
  - `implementer` for substantial code generation
  - `final-reviewer` for expensive final review
- minimal MCP footprint:
  - `playwright`
  - `context7`
- custom global tools:
  - `tail_log`
  - `clipboard_image`

The installer deploys a versioned bundle into `~/.config/opencode` and preserves any existing config by creating a backup.

## Supported platforms

Supported:

- Linux
- macOS
- WSL2

Not supported:

- native Windows

Notes:

- On Linux the bootstrap installs clipboard support through `xclip` or `wl-clipboard` depending on session type.
- On macOS the bootstrap attempts to install `pngpaste` if Homebrew is available.
- On WSL the bootstrap is supported, but clipboard image behavior can still depend on the host setup and is considered best-effort.

## What gets installed

Global OpenCode bundle:

- `~/.config/opencode/AGENTS.md`
- `~/.config/opencode/opencode.json`
- `~/.config/opencode/commands/*.md`
- `~/.config/opencode/prompts/*.md`
- `~/.config/opencode/agents/*.md`
- `~/.config/opencode/skills/*/SKILL.md`
- `~/.config/opencode/tools/*.ts`

The installed configuration includes:

- primary agents:
  - `fast`
  - `build`
  - `plan`
  - `deep`
- subagents:
  - `researcher`
  - `designer`
  - `planner`
  - `verifier`
  - `reviewer`
  - `docs-research`
  - `frontend-visual`
  - `implementer`
  - `final-reviewer`
  - `project-bootstrapper`
  - `grounded-researcher`
  - `loop-orchestrator`
  - `project-evolver`

Global workflow commands:

- `/ocb-project-init`
- `/ocb-explore`
- `/ocb-grounded`
- `/ocb-plan`
- `/ocb-implement`
- `/ocb-verify`
- `/ocb-fix`
- `/ocb-evolve`
- `/ocb-loop`

## What the bootstrap script does not do

The script intentionally does **not** copy or migrate secrets.

It does not copy:

- `~/.local/share/opencode/auth.json`
- provider API keys
- MCP OAuth tokens
- shell profile secrets
- session history or cache data

After installation, authentication remains a manual step.

## Quick start

From a local clone:

```bash
cd /path/to/opencode-bootstrap
chmod +x bootstrap.sh scripts/verify.sh
./bootstrap.sh
```

Typical future GitHub usage:

```bash
git clone <your-repo-url> opencode-bootstrap
cd opencode-bootstrap
./bootstrap.sh
```

## How the target project is chosen

Project-specific rules are **not** applied globally and are **never** written silently into an arbitrary repository.

The target project is chosen by the current OpenCode session root:

- if you start OpenCode inside a repository, that repository becomes the candidate target;
- if you run `opencode /path/to/project`, that directory becomes the candidate target.

Recommended flow:

```bash
cd /path/to/project
opencode
```

Then inside OpenCode run:

```text
/ocb-project-init
```

What happens next:

1. OpenCode detects the current repository root
2. `/ocb-project-init` shows the detected path
3. it asks for explicit confirmation before writing anything
4. only after confirmation does it create project-specific files

If the detected path is wrong, abort and restart OpenCode from the correct project root.

### Where project-specific rules are written

Project-specific intelligence is written inside the repository under:

```text
.opencode/project/
```

Main artifacts:

- `.opencode/project/PROJECT_PROFILE.json`
- `.opencode/project/PROJECT_RULES.generated.md`
- `.opencode/project/LEARNED_RULES.generated.md`
- `.opencode/project/PLAN.md`
- `.opencode/project/RESEARCH.md`
- `.opencode/project/VERIFY.md`
- `.opencode/project/patches/`
- `.opencode/project/evolutions/`
- `.opencode/project/loops/`

The bootstrap also updates the local project `opencode.json` so these generated rule files are loaded through `instructions`.

It does **not** require overwriting the project's own `AGENTS.md`.

## Project bootstrap workflow

Once the global bootstrap is installed, the normal first step inside a new project is:

```text
/ocb-project-init
```

This command:

- inspects the current repository;
- asks targeted follow-up questions about languages, versions, frameworks, CI, testing, quality tools, debugging preferences, and workflow expectations;
- accepts free-form answers instead of forcing a fixed preset catalog;
- generates project-specific OpenCode rules for that repository only.

After that, the recommended daily workflow is:

```text
/ocb-explore
/ocb-grounded
/ocb-plan
/ocb-implement
/ocb-verify
/ocb-fix
/ocb-evolve
/ocb-loop
```

## Bootstrap flow

The installer follows this sequence:

1. `preflight`
2. `install dependencies`
3. `install opencode`
4. `deploy bundle to staging`
5. `verify staging`
6. `backup and promote`
7. `print next steps`

## Flags

```text
--force            Continue even in destructive situations where allowed
--dry-run          Print actions without executing them
--skip-deps        Do not install missing system dependencies
--skip-opencode    Do not install OpenCode if missing
--skip-backup      Replace existing ~/.config/opencode without backup
--verify-only      Only run verification against the target directory
--target-dir PATH  Override install target directory
--bundle-dir PATH  Override bundle source directory
--opencode-version VERSION
                   Install a specific opencode-ai version via npm
--help             Show usage
```

## Default installation behavior

The bootstrap script tries to be practical and reproducible.

- If `node`, `npm`, or `npx` are missing, it installs them using the detected package manager when supported.
- If `opencode` is missing, it installs `opencode-ai@1.2.24` via `npm`.
- If clipboard dependencies are missing, it installs platform-specific helpers when supported.
- If `~/.config/opencode` already exists, it moves it to a timestamped backup.

## Package manager behavior

Detected package managers:

- `brew`
- `apt-get`
- `dnf`
- `pacman`
- `zypper`

If none of these are available and required dependencies are missing, the script exits with a clear message.

## Verification

You can run verification separately at any time:

```bash
./scripts/verify.sh
```

Verification checks:

- bundle files exist in target directory
- `opencode` is installed and callable
- `fast`, `build`, `plan`, and `deep` are present
- project intelligence agents and commands are installed in the bundle
- `playwright` and `context7` are configured
- `fast` uses `openai/gpt-5.3-codex`
- `implementer` uses Claude Sonnet
- `final-reviewer` uses Claude Opus

## Manual post-install steps

After bootstrap, do this manually:

```bash
opencode auth login
opencode auth list
opencode mcp list
```

Optional smoke test after authentication:

```bash
opencode run --agent fast "Reply only with OK"
```

## Repository layout

```text
.
├── bootstrap.sh
├── README.md
├── README.ru.md
├── PROJECT_INTELLIGENCE_PLAN.md
├── bundle/
│   ├── AGENTS.md
│   ├── MANIFEST.txt
│   ├── VERSION
│   ├── checksums.txt
│   ├── commands/
│   ├── opencode.json
│   ├── prompts/
│   ├── agents/
│   ├── skills/
│   └── tools/
└── scripts/
    ├── generate-checksums.sh
    └── verify.sh
```

## Design choices

### Why a bundle

We intentionally ship a versioned bundle instead of telling people to copy `~/.config/opencode` manually.

Benefits:

- easier to version and share
- easier to review changes
- easier to reproduce on another machine
- easier to publish as a GitHub repository or release archive

### Why not copy auth data

Because credentials should not be baked into a shareable developer toolkit.

### Why Linux + macOS + WSL only

Because native Windows support would require a separate bootstrap path and a different clipboard/runtime story. The supported path on Windows is WSL.

### Why not use many MCP servers

Because MCP tools add context and tool selection overhead. This setup deliberately keeps only the two high-value servers:

- `playwright`
- `context7`

## Operational rules embedded in the bundle

The installed configuration assumes:

- one write-heavy agent per project at a time
- no `git worktree` dependency
- logs, diagnostics, tests, and browser evidence are primary debugging inputs
- research and planning come before implementation on medium and large tasks
- global config remains generic; project-specific rules are generated per repository

## Security model

- this repository does not ship secrets or auth state
- `bundle/opencode.json` intentionally allows broad `bash` usage because OpenCode is meant to act as a coding agent
- review `bundle/opencode.json` before using this setup in sensitive or locked-down environments
- bundle integrity is tracked with `bundle/checksums.txt`

## Updating the bundle

When you improve the live configuration and want to publish a new version of this kit:

1. update the files under `bundle/`
2. update `bundle/VERSION`
3. run `./scripts/generate-checksums.sh`
4. run `./scripts/verify.sh --target-dir "$HOME/.config/opencode"` if needed
5. commit and tag a new release

## Recommended sharing model

Once you create a GitHub repository, the cleanest user flow will be:

```bash
git clone <your-repo-url> opencode-bootstrap
cd opencode-bootstrap
./bootstrap.sh
```

If you later want true remote one-click install, add a small remote installer that downloads a tagged release archive and runs `bootstrap.sh` locally. That should be a second stage, not the first version.
