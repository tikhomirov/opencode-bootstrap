<h1 align="center">🧠 OpenCode Bootstrap</h1>

<p align="center">Готовый bootstrap для усиления глобального OpenCode и генерации project-specific intelligence.</p>

<p align="center">
  <a href="./README.md"><img src="https://img.shields.io/badge/README-English-1f6feb" alt="English README"></a>
  <img src="https://img.shields.io/badge/platform-Linux%20%7C%20macOS%20%7C%20WSL-0ea5e9" alt="Platforms">
  <img src="https://img.shields.io/badge/windows-native%20unsupported-lightgrey" alt="Windows unsupported">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="MIT License">
  <img src="https://img.shields.io/github/actions/workflow/status/tikhomirov/opencode-bootstrap/ci.yml?branch=main&label=ci" alt="CI">
</p>

## Что дает этот репозиторий

- усиленный глобальный baseline OpenCode для daily work, planning, verification, debugging и review;
- project bootstrap через `/ocb-project-init`, который превращает repo evidence + короткий диалог в проектные правила;
- явные project artifacts в `.opencode/project/`, а не “магию в истории чата”;
- bounded workflow-команды: explore, grounded analysis, plan, implement, verify, fix, evolve и loop;
- GPT-first orchestration с точечным использованием Anthropic только там, где это действительно оправдано.

## Поддерживаемые платформы

- Linux
- macOS
- WSL2

Не поддерживается:

- native Windows

Clipboard helpers:

- Linux X11: `xclip`
- Linux Wayland: `wl-clipboard`
- macOS: `pngpaste`, если доступен Homebrew

## Что устанавливается

Глобальный OpenCode bundle в `~/.config/opencode/`:

- `AGENTS.md`
- `opencode.json`
- `commands/*.md`
- `prompts/*.md`
- `agents/*.md`
- `skills/*/SKILL.md`
- `tools/*.ts`

Основные агенты:

- primary: `fast`, `build`, `plan`, `deep`
- workflow: `project-bootstrapper`, `grounded-researcher`, `loop-orchestrator`, `project-evolver`
- support: `researcher`, `designer`, `planner`, `verifier`, `reviewer`, `docs-research`, `frontend-visual`, `implementer`, `final-reviewer`

Глобальные команды:

- `/ocb-project-init`
- `/ocb-explore`
- `/ocb-grounded`
- `/ocb-plan`
- `/ocb-implement`
- `/ocb-verify`
- `/ocb-fix`
- `/ocb-evolve`
- `/ocb-loop`

## Быстрый старт

```bash
git clone git@github.com:tikhomirov/opencode-bootstrap.git
cd opencode-bootstrap
chmod +x bootstrap.sh scripts/verify.sh scripts/generate-checksums.sh
./bootstrap.sh
```

Flow bootstrap:

1. preflight
2. install dependencies
3. install OpenCode if missing
4. deploy bundle to staging
5. verify staging
6. backup and promote

Полезные флаги:

```text
--dry-run
--verify-only
--skip-deps
--skip-opencode
--skip-backup
--target-dir PATH
--bundle-dir PATH
--opencode-version VERSION
```

## Секреты и auth

Bootstrap **не копирует**:

- `~/.local/share/opencode/auth.json`
- provider API keys
- MCP OAuth tokens
- секреты из shell profile
- историю сессий и cache files

Ручные шаги после установки:

```bash
opencode auth login
opencode auth list
opencode mcp list
```

## Как применяются проектные правила

Project-specific rules не применяются глобально и не записываются молча в случайный репозиторий.

Target project = текущий root OpenCode-сессии.

Рекомендуемый сценарий:

```bash
cd /path/to/project
opencode
```

Дальше внутри OpenCode:

```text
/ocb-project-init
```

Flow:

1. OpenCode определяет текущий корень репозитория
2. команда показывает этот путь
3. запрашивает явное подтверждение
4. только после подтверждения пишет project artifacts

Если путь определен неверно, нужно остановиться и перезапустить OpenCode из правильного корня проекта.

## Что создает `/ocb-project-init`

Внутри текущего репозитория:

```text
.opencode/project/
```

Основные артефакты:

- `PROJECT_PROFILE.json`
- `PROJECT_RULES.generated.md`
- `LEARNED_RULES.generated.md`
- `PLAN.md`
- `RESEARCH.md`
- `VERIFY.md`
- `patches/`
- `evolutions/`
- `loops/`

Локальный `opencode.json` проекта обновляется так, чтобы generated rule files подхватывались через `instructions`.

## Daily workflow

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

## Проверка

Запуск:

```bash
./scripts/verify.sh
```

Проверяется:

- наличие bundle-файлов
- доступность OpenCode
- обязательные агенты
- MCP-конфигурация (`playwright`, `context7`)
- `fast -> openai/gpt-5.3-codex`
- `implementer -> Claude Sonnet`
- `final-reviewer -> Claude Opus`

## Структура репозитория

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

## Operational assumptions

- один write-heavy агент на проект одновременно
- нет зависимости от `git worktree`
- логи, тесты, diagnostics и browser evidence — главные источники истины при отладке
- глобальный слой остается универсальным, а проектная специфика генерируется отдельно для каждого репозитория

## Поддержка bundle

При обновлении bundle:

1. обнови файлы в `bundle/`
2. обнови `bundle/VERSION`
3. запусти `./scripts/generate-checksums.sh`
4. при необходимости прогоняй `./scripts/verify.sh --target-dir "$HOME/.config/opencode"`
5. обнови `CHANGELOG.md`
