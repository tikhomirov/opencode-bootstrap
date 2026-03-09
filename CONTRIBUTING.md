# Contributing

Thanks for contributing to `opencode-bootstrap`.

## Scope

This repository is focused on one thing: reproducible bootstrap of a curated global OpenCode setup for Linux, macOS, and WSL.

Please keep changes aligned with that goal.

## Principles

- Prefer minimal and reviewable diffs.
- Keep the bootstrap flow idempotent.
- Do not add secrets, tokens, or machine-specific credentials.
- Keep MCP usage intentionally small.
- Preserve Linux + macOS + WSL compatibility.

## Before opening a PR

Run at least:

```bash
sh -n bootstrap.sh
sh -n scripts/verify.sh
./bootstrap.sh --dry-run --target-dir /tmp/opencode-bootstrap-dry-run
./bootstrap.sh --target-dir /tmp/opencode-bootstrap-test --force --skip-backup
./scripts/verify.sh --target-dir /tmp/opencode-bootstrap-test
./scripts/generate-checksums.sh
```

Then clean up temporary directories.

## Bundle changes

If you change anything under `bundle/`:

1. update the relevant files
2. regenerate `bundle/checksums.txt`
3. run the bootstrap smoke checks
4. update `CHANGELOG.md` if the change is user-visible

## Security

Do not commit:

- `~/.local/share/opencode/auth.json`
- API keys
- OAuth tokens
- session exports containing secrets
- machine-specific shell profile data
