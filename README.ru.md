# OpenCode Bootstrap

Русскоязычный bootstrap-набор для развертывания глобальной конфигурации OpenCode на Linux, macOS и WSL.

[English README](./README.md)

Теперь репозиторий ставит не только усиленный глобальный baseline OpenCode, но и project bootstrap workflow, который умеет генерировать проектную OpenCode-специфику из текущего репозитория и короткого диалога.

## Что делает этот репозиторий

Репозиторий ставит готовую глобальную конфигурацию OpenCode, собранную вокруг следующих принципов:

- `build` для обычной ежедневной разработки
- `plan` для безопасного planning-first режима
- `fast` для быстрых багфиксов
- `deep` для больших фич и рискованных изменений
- GPT-first routing для research, design, plan, verify и review
- ограниченное и экономное использование Anthropic:
  - `implementer` только для крупных блоков кода
  - `final-reviewer` только для дорогого финального review
- минимальный набор MCP:
  - `playwright`
  - `context7`
- глобальные custom tools:
  - `tail_log`
  - `clipboard_image`

Установщик разворачивает versioned bundle в `~/.config/opencode` и сохраняет существующую конфигурацию в backup.

## Поддерживаемые платформы

Поддерживаются:

- Linux
- macOS
- WSL2

Не поддерживается:

- native Windows

Примечания:

- На Linux bootstrap ставит `xclip` или `wl-clipboard` в зависимости от типа графической сессии.
- На macOS bootstrap пытается поставить `pngpaste`, если доступен Homebrew.
- На WSL сценарий поддерживается, но поведение clipboard image остается best-effort и зависит от окружения хоста.

## Что устанавливается

Глобальный bundle OpenCode:

- `~/.config/opencode/AGENTS.md`
- `~/.config/opencode/opencode.json`
- `~/.config/opencode/commands/*.md`
- `~/.config/opencode/prompts/*.md`
- `~/.config/opencode/agents/*.md`
- `~/.config/opencode/skills/*/SKILL.md`
- `~/.config/opencode/tools/*.ts`

В bundle входят:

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

Глобальные workflow-команды:

- `/ocb-project-init`
- `/ocb-explore`
- `/ocb-grounded`
- `/ocb-plan`
- `/ocb-implement`
- `/ocb-verify`
- `/ocb-fix`
- `/ocb-evolve`
- `/ocb-loop`

## Что bootstrap намеренно не делает

Скрипт намеренно **не копирует** секреты и auth-данные.

Не переносятся:

- `~/.local/share/opencode/auth.json`
- provider API keys
- MCP OAuth tokens
- секреты из shell profile
- история сессий и кеши

Аутентификация после установки выполняется вручную.

## Быстрый старт

Из локального клона:

```bash
cd /path/to/opencode-bootstrap
chmod +x bootstrap.sh scripts/verify.sh scripts/generate-checksums.sh
./bootstrap.sh
```

Типовой сценарий после публикации на GitHub:

```bash
git clone <your-repo-url> opencode-bootstrap
cd opencode-bootstrap
./bootstrap.sh
```

## Как выбирается проект, к которому применяются правила

Проектные правила **не применяются глобально** и **никогда не записываются молча в произвольный репозиторий**.

Target project определяется текущим корнем OpenCode-сессии:

- если ты запускаешь OpenCode внутри репозитория, candidate target = этот репозиторий;
- если ты запускаешь `opencode /path/to/project`, candidate target = указанный путь.

Рекомендуемый сценарий:

```bash
cd /path/to/project
opencode
```

После этого внутри OpenCode запускается:

```text
/ocb-project-init
```

Дальше происходит строго такой flow:

1. OpenCode определяет текущий корень репозитория
2. `/ocb-project-init` показывает обнаруженный путь
3. перед любой записью просит явное подтверждение
4. только после подтверждения пишет project-specific artifacts

Если путь определен неверно, нужно прервать сценарий и заново запустить OpenCode из правильного корня проекта.

### Куда пишется проектная специфика

Project-specific intelligence пишется внутрь самого репозитория в:

```text
.opencode/project/
```

Основные артефакты:

- `.opencode/project/PROJECT_PROFILE.json`
- `.opencode/project/PROJECT_RULES.generated.md`
- `.opencode/project/LEARNED_RULES.generated.md`
- `.opencode/project/PLAN.md`
- `.opencode/project/RESEARCH.md`
- `.opencode/project/VERIFY.md`
- `.opencode/project/patches/`
- `.opencode/project/evolutions/`
- `.opencode/project/loops/`

Bootstrap также обновляет локальный `opencode.json` проекта, чтобы generated rules подключались через `instructions`.

При этом он **не требует** перезаписывать проектный `AGENTS.md`.

## Project bootstrap workflow

После установки глобального bootstrap первый правильный шаг в новом проекте такой:

```text
/ocb-project-init
```

Эта команда:

- анализирует текущий репозиторий;
- задает точечные уточняющие вопросы про языки, версии, фреймворки, CI, тесты, quality tools, debugging preferences и workflow expectations;
- принимает свободные ответы, а не заставляет выбирать из жесткого каталога пресетов;
- генерирует проектные OpenCode-правила только для этого репозитория.

После этого рекомендуемый daily workflow такой:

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

## Этапы bootstrap

Скрипт проходит через следующие шаги:

1. `preflight`
2. `install dependencies`
3. `install opencode`
4. `deploy bundle to staging`
5. `verify staging`
6. `backup and promote`
7. `print next steps`

## Флаги

```text
--force            Разрешает потенциально опасные шаги там, где это предусмотрено
--dry-run          Печатает действия без выполнения
--skip-deps        Не устанавливать отсутствующие системные зависимости
--skip-opencode    Не устанавливать OpenCode, если он отсутствует
--skip-backup      Заменить ~/.config/opencode без backup
--verify-only      Только проверить уже установленную конфигурацию
--target-dir PATH  Переопределить target directory
--bundle-dir PATH  Переопределить source bundle directory
--opencode-version VERSION
                   Установить конкретную версию opencode-ai через npm
--help             Показать справку
```

## Поведение по умолчанию

- Если `node`, `npm` или `npx` отсутствуют, bootstrap пытается установить их через поддерживаемый package manager.
- Если `opencode` отсутствует, bootstrap ставит `opencode-ai@1.2.24` через `npm`.
- Если clipboard-зависимости отсутствуют, bootstrap ставит platform-specific helper, если это поддерживается.
- Если `~/.config/opencode` уже существует, он переносится в timestamped backup.

## Проверка после установки

Проверку можно запускать отдельно:

```bash
./scripts/verify.sh
```

Что проверяется:

- наличие всех bundle-файлов из manifest
- доступность `opencode`
- наличие `fast`, `build`, `plan`, `deep`
- наличие project intelligence agents и commands в bundle
- наличие `playwright` и `context7`
- использование `openai/gpt-5.3-codex` для `fast`
- использование Claude Sonnet для `implementer`
- использование Claude Opus для `final-reviewer`

## Ручные шаги после bootstrap

После установки сделай вручную:

```bash
opencode auth login
opencode auth list
opencode mcp list
```

Опциональный smoke test после логина:

```bash
opencode run --agent fast "Reply only with OK"
```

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

## Почему bundle, а не копирование ~/.config/opencode

Потому что bundle:

- проще версионировать
- проще ревьюить
- проще переносить на другую машину
- проще публиковать как репозиторий или release archive

## Почему не переносится auth

Потому что это уже зона секретов и credentials, а не reusable developer toolkit.

## Почему только Linux + macOS + WSL

Потому что native Windows потребовал бы отдельного bootstrap-пути, отдельной истории с clipboard и отдельного runtime support. Поддерживаемый путь на Windows — WSL.

## Почему мало MCP

Потому что MCP-сервера расширяют tool-space и контекст. В этом наборе намеренно оставлены только два действительно ценных сервера:

- `playwright`
- `context7`

## Встроенные operational rules

Эта конфигурация предполагает:

- один write-heavy агент на проект одновременно
- отсутствие зависимости от `git worktree`
- использование логов, diagnostics, тестов и browser evidence как основных источников истины при отладке
- research и plan перед implementation на средних и больших задачах
- глобальный слой остается универсальным, а проектная специфика генерируется отдельно для каждого репозитория

## Как обновлять bundle

Если ты улучшаешь live-конфигурацию и хочешь выпустить новую версию:

1. обнови файлы в `bundle/`
2. обнови `bundle/VERSION`
3. запусти `./scripts/generate-checksums.sh`
4. прогони bootstrap smoke checks
5. обнови `CHANGELOG.md`, если изменение пользовательское

## Рекомендованная модель распространения

После публикации на GitHub самый чистый пользовательский сценарий будет таким:

```bash
git clone <your-repo-url> opencode-bootstrap
cd opencode-bootstrap
./bootstrap.sh
```

Если позже понадобится настоящий remote one-click install, лучше добавить отдельный маленький installer, который скачивает tagged release archive и запускает `bootstrap.sh` локально. Это уже вторая итерация.
