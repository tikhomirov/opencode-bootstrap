# Changelog

All notable changes to this project will be documented in this file.

The format is inspired by Keep a Changelog.

## [0.3.0] - 2026-03-14

### Changed
- Standardized orchestration around a GPT-led workflow with explicit research, design, planning, verification, and review handoffs.
- Strengthened shipped agent, prompt, and rule guidance for repo-aware evidence gathering, scoped implementation, and evidence-backed validation.

### Added
- Project intelligence workflow with persisted overlays, loop state management, and reusable project evolution commands.
- Custom tools and shipped skills for project overlay generation, grounded analysis, bounded loops, patch capture, and evolution from fixes.

## [0.2.2] - 2026-03-13

### Changed
- Normalized `fast` and `build` routing around GPT orchestration with Anthropic code generation via `implementer`.
- Added explicit `anthropic` provider configuration and provider allowlisting in the shipped OpenCode config.
- Hardened global prompts and agent rules around evidence gathering, explicit handoffs, and non-speculative planning.

### Added
- `EVALUATION.md` with a golden-task checklist, scoring rubric, and dashboard ideas for comparing baseline vs bundled OpenCode behavior.
- Global `bundle-maintenance` skill for repositories that ship installable bundles or generated artifacts and need manifest/checksum/smoke-test discipline.
- Beginner onboarding command `/ocb-start` plus more action-oriented command and README guidance.
- Aligned all `/ocb-*` command docs with beginner UX: plain-language descriptions, artifact callouts, and next-step guidance on every command.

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
