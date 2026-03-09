# Changelog

All notable changes to this project will be documented in this file.

The format is inspired by Keep a Changelog.

## [0.2.0] - 2026-03-10

### Added
- Project intelligence layer with `/ocb-*` workflow commands.
- Interactive `project-bootstrapper` flow for project-specific OpenCode overlays.
- Persisted project artifacts under `.opencode/project/`.
- Grounded analysis, project evolution, and bounded loop agent/skill/tool support.
- New custom tools for project overlay management and loop state persistence.
- Detailed implementation plan in `PROJECT_INTELLIGENCE_PLAN.md`.
- Clear README guidance for how the target project is selected and confirmed.

## [0.1.0] - 2026-03-10

### Added
- Initial public bootstrap kit for Linux, macOS, and WSL.
- Global OpenCode bundle with agents, prompts, skills, and tools.
- `bootstrap.sh` with preflight, backup, staging, verification, and promotion flow.
- `scripts/verify.sh` verification entrypoint.
- `bundle/checksums.txt` integrity file and checksum validation flow.
- GitHub Actions CI for syntax and bootstrap smoke testing.
- English and Russian README files.
- MIT license, contribution guide, and security policy.
