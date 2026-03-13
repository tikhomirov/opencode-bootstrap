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
- встроенный skill `bundle-maintenance` для безопасных изменений shipped artifacts, manifest/checksum файлов и smoke-test flow;
- GPT-first orchestration с явным Anthropic routing для code generation и high-risk final review.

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

- `/ocb-start`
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

## Если вы новичок, начните отсюда

После установки запомните одну команду:

```text
/ocb-start
```

Что делать дальше:

1. Один раз выполните `opencode auth login`.
2. Откройте свой репозиторий через `cd /path/to/project && opencode`.
3. Введите `/ocb-start`.
4. Если проект ещё не инициализирован, команда сразу подскажет одно действие. Если уже инициализирован, покажет короткое нумерованное меню и затем даст одну команду для выполнения.

Безопасный путь по умолчанию для большинства задач остается таким:

```text
/ocb-project-init
/ocb-plan <задача>
/ocb-implement
/ocb-verify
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

## Что делать после `/ocb-project-init`

Коротко: после `/ocb-project-init` для обычной работы используйте команды `/ocb-*`. Они подсказывают OpenCode, что именно вы хотите сделать и какие project files использовать.

Если не уверены, что вводить дальше, запустите `/ocb-start` и он направит вас к нужной workflow-команде.

Самый простой flow для новичка:

1. Один раз запускаете `/ocb-project-init` в репозитории.
2. Для новой задачи запускаете `/ocb-plan <что нужно изменить>`.
3. Когда план вас устраивает, запускаете `/ocb-implement`.
4. Когда работа закончена, запускаете `/ocb-verify`.

Если запомнить только один шаблон, пусть будет этот:

```text
/ocb-project-init
/ocb-plan add X
/ocb-implement
/ocb-verify
```

Если запомнить только одну команду, пусть будет эта:

```text
/ocb-start
```

## Команды и агенты - в чем разница

Если вы только начинаете пользоваться OpenCode, это важный момент.

- `/ocb-*` - это готовые команды. Именно ими лучше пользоваться в чате.
- `fast`, `build`, `plan` и `deep` в переключателе агента - это базовые агенты. Проще всего считать их внутренними режимами работы.
- Команда сама выбирает правильный режим и нужные инструкции. Например, `/ocb-plan` запускает режим планирования, а `/ocb-implement` - режим реализации.
- В обычной работе используйте `/ocb-*` команды. Базовых агентов вручную переключайте только если уже понимаете разницу.

Почему это полезно:

- команды проще для новичков, потому что прямо говорят, что вы хотите: исследовать, спланировать, реализовать, проверить, починить
- команды используют project files, созданные через `/ocb-project-init`
- команды держат работу структурированной, поэтому OpenCode реже пропускает планирование или проверку
- команды сохраняют полезные артефакты: `PLAN.md`, `RESEARCH.md`, `VERIFY.md` и историю фиксов

## Какую команду использовать?

| Ситуация | Что запускать | Что получите |
| --- | --- | --- |
| Не понимаете, что вводить дальше | `/ocb-start` | Простой следующий шаг: настройка проекта или нужная workflow-команда |
| Нужно безопасно сделать новую задачу | `/ocb-plan <задача>` | Пошаговый план в `.opencode/project/PLAN.md` |
| План уже готов и нужны изменения в коде | `/ocb-implement` | Изменения в коде по сохраненному плану и project rules |
| Нужно проверить, что все сделано правильно | `/ocb-verify` | Краткий отчет проверки в `.opencode/project/VERIFY.md` |
| Что-то сломалось | `/ocb-fix <баг>` | Сначала отладку, потом небольшой фикс и заметку о нем |
| Вы еще не выбрали решение | `/ocb-explore <тема>` | Варианты, плюсы и минусы, заметки исследования |
| Нужен строгий фактический ответ | `/ocb-grounded <вопрос>` | Ответ только на основе проверенных данных |
| Ошибки повторяются снова и снова | `/ocb-evolve` | Более сильные learned project rules из истории фиксов |
| Задача требует нескольких контролируемых итераций | `/ocb-loop new <задача>` | Bounded iterative workflow с сохраненным состоянием |

## Примеры для новичков

Не знаете, с чего начать:

```text
/ocb-start
```

Новая фича:

```text
/ocb-project-init
/ocb-plan добавить команду для проверки bundle
/ocb-implement
/ocb-verify
```

Багфикс:

```text
/ocb-project-init
/ocb-fix в README указана команда, которой не существует
/ocb-verify
```

Сначала исследовать, потом кодить:

```text
/ocb-project-init
/ocb-explore как безопаснее всего проверять bundle после установки?
/ocb-plan улучшить проверку bundle, не ломая bootstrap
```

Нужен строгий фактический ответ:

```text
/ocb-grounded какие файлы определяют shipped bundle OpenCode?
```

## Daily workflow

- Основной путь для большинства задач: `/ocb-plan -> /ocb-implement -> /ocb-verify`
- Используйте `/ocb-explore` перед планированием, если еще выбираете между вариантами
- Используйте `/ocb-grounded`, когда нужен строгий ответ только на основе подтвержденных данных
- Используйте `/ocb-fix` вместо `/ocb-plan`, если что-то уже сломано и сначала нужна отладка
- Используйте `/ocb-evolve` после нескольких фиксов, чтобы усилить learned project rules
- Используйте `/ocb-loop` только для более крупных задач, где может понадобиться несколько контролируемых раундов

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
- routing провайдеров для `openai` и `anthropic`
- `fast -> openai/gpt-5.4`
- `implementer -> Claude Sonnet`
- `final-reviewer -> Claude Opus`

## Политика routing

- `fast` и `build` используют GPT-5.4 для orchestration, исследования репозитория, планирования и верификации
- `implementer` использует Claude Sonnet для code generation и крупных refactor-шагов
- `final-reviewer` использует Claude Opus только для больших или рискованных финальных review
- если данных недостаточно, агент должен остановиться, назвать недостающие подтверждения и не гадать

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

## Evaluation

- используйте `EVALUATION.md` как repeatable golden-task checklist и способ A/B-сравнения baseline OpenCode с конфигурацией из bundle
