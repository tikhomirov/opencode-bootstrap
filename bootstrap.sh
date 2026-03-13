#!/bin/sh

set -eu

PROJECT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
BUNDLE_DIR_DEFAULT="$PROJECT_DIR/bundle"
TARGET_DIR_DEFAULT="$HOME/.config/opencode"

FORCE=0
DRY_RUN=0
SKIP_DEPS=0
SKIP_OPENCODE=0
SKIP_BACKUP=0
VERIFY_ONLY=0

BUNDLE_DIR="$BUNDLE_DIR_DEFAULT"
TARGET_DIR="$TARGET_DIR_DEFAULT"
OPENCODE_VERSION="1.2.24"

PLATFORM=""
SESSION_TYPE=""
PACKAGE_MANAGER=""
SUDO_CMD=""
OPENCODE_BIN=""

usage() {
  cat <<EOF
Usage: ./bootstrap.sh [options]

Options:
  --force
  --dry-run
  --skip-deps
  --skip-opencode
  --skip-backup
  --verify-only
  --target-dir PATH
  --bundle-dir PATH
  --opencode-version VERSION
  --help
EOF
}

log() {
  printf '==> %s\n' "$*"
}

warn() {
  printf 'WARN: %s\n' "$*" >&2
}

die() {
  printf 'ERROR: %s\n' "$*" >&2
  exit 1
}

command_exists() {
  command -v "$1" >/dev/null 2>&1
}

run_cmd() {
  if [ "$DRY_RUN" -eq 1 ]; then
    printf '+ %s\n' "$*"
    return 0
  fi
  sh -c "$*"
}

validate_inputs() {
  case "$OPENCODE_VERSION" in
    *[!A-Za-z0-9._-]*)
      die "Unsupported characters in --opencode-version"
      ;;
  esac

  case "$TARGET_DIR" in
    ""|"/"|"$HOME"|"$HOME/"|"$HOME/.config"|"$HOME/.config/")
      die "Refusing to use an unsafe --target-dir value: $TARGET_DIR"
      ;;
  esac
}

parse_args() {
  while [ "$#" -gt 0 ]; do
    case "$1" in
      --force)
        FORCE=1
        ;;
      --dry-run)
        DRY_RUN=1
        ;;
      --skip-deps)
        SKIP_DEPS=1
        ;;
      --skip-opencode)
        SKIP_OPENCODE=1
        ;;
      --skip-backup)
        SKIP_BACKUP=1
        ;;
      --verify-only)
        VERIFY_ONLY=1
        ;;
      --target-dir)
        shift
        [ "$#" -gt 0 ] || die "Missing value for --target-dir"
        TARGET_DIR="$1"
        ;;
      --bundle-dir)
        shift
        [ "$#" -gt 0 ] || die "Missing value for --bundle-dir"
        BUNDLE_DIR="$1"
        ;;
      --opencode-version)
        shift
        [ "$#" -gt 0 ] || die "Missing value for --opencode-version"
        OPENCODE_VERSION="$1"
        ;;
      --help|-h)
        usage
        exit 0
        ;;
      *)
        die "Unknown option: $1"
        ;;
    esac
    shift
  done
}

detect_platform() {
  case "$(uname -s)" in
    Linux)
      if [ -n "${WSL_DISTRO_NAME:-}" ] || grep -qi microsoft /proc/version 2>/dev/null; then
        PLATFORM="wsl"
      else
        PLATFORM="linux"
      fi
      ;;
    Darwin)
      PLATFORM="macos"
      ;;
    *)
      die "Unsupported platform. Supported: Linux, macOS, WSL"
      ;;
  esac
}

detect_session_type() {
  case "$PLATFORM" in
    linux)
      if [ "${XDG_SESSION_TYPE:-}" = "wayland" ] || [ -n "${WAYLAND_DISPLAY:-}" ]; then
        SESSION_TYPE="wayland"
      elif [ "${XDG_SESSION_TYPE:-}" = "x11" ] || [ -n "${DISPLAY:-}" ]; then
        SESSION_TYPE="x11"
      else
        SESSION_TYPE="headless"
      fi
      ;;
    wsl)
      SESSION_TYPE="wsl"
      ;;
    macos)
      SESSION_TYPE="macos"
      ;;
  esac
}

detect_package_manager() {
  if command_exists brew; then
    PACKAGE_MANAGER="brew"
  elif command_exists apt-get; then
    PACKAGE_MANAGER="apt"
  elif command_exists dnf; then
    PACKAGE_MANAGER="dnf"
  elif command_exists pacman; then
    PACKAGE_MANAGER="pacman"
  elif command_exists zypper; then
    PACKAGE_MANAGER="zypper"
  else
    PACKAGE_MANAGER=""
  fi
}

prepare_sudo() {
  SUDO_CMD=""
  case "$PACKAGE_MANAGER" in
    apt|dnf|pacman|zypper)
      if [ "$(id -u)" -ne 0 ]; then
        command_exists sudo || die "sudo is required for package installation"
        SUDO_CMD="sudo"
      fi
      ;;
  esac
}

pkg_install() {
  [ "$#" -gt 0 ] || return 0
  case "$PACKAGE_MANAGER" in
    brew)
      run_cmd "brew install $*"
      ;;
    apt)
      run_cmd "$SUDO_CMD apt-get update"
      run_cmd "$SUDO_CMD apt-get install -y $*"
      ;;
    dnf)
      run_cmd "$SUDO_CMD dnf install -y $*"
      ;;
    pacman)
      run_cmd "$SUDO_CMD pacman -Sy --noconfirm $*"
      ;;
    zypper)
      run_cmd "$SUDO_CMD zypper install -y $*"
      ;;
    *)
      die "No supported package manager available for installing: $*"
      ;;
  esac
}

preflight() {
  validate_inputs
  [ -n "${HOME:-}" ] || die "HOME is not set"
  [ -d "$BUNDLE_DIR" ] || die "Bundle directory not found: $BUNDLE_DIR"
  [ -f "$BUNDLE_DIR/opencode.json" ] || die "Bundle is missing opencode.json"
  [ -f "$BUNDLE_DIR/MANIFEST.txt" ] || die "Bundle is missing MANIFEST.txt"
  detect_platform
  detect_session_type
  detect_package_manager
  prepare_sudo
  log "Platform: $PLATFORM"
  log "Session type: $SESSION_TYPE"
  if [ -n "$PACKAGE_MANAGER" ]; then
    log "Package manager: $PACKAGE_MANAGER"
  else
    warn "No supported package manager detected"
  fi
}

ensure_node_toolchain() {
  if command_exists node && command_exists npm && command_exists npx; then
    log "Node toolchain already present"
    return 0
  fi

  if [ "$DRY_RUN" -eq 1 ]; then
    log "Node toolchain is missing and would be installed"
    return 0
  fi

  [ "$SKIP_DEPS" -eq 0 ] || die "Node/npm/npx are missing and --skip-deps was used"
  [ -n "$PACKAGE_MANAGER" ] || die "Node toolchain missing and no supported package manager detected"

  log "Installing Node.js toolchain"
  case "$PACKAGE_MANAGER" in
    brew)
      pkg_install node
      ;;
    apt|dnf|pacman|zypper)
      pkg_install nodejs npm
      ;;
  esac

  command_exists node || die "node is still missing after installation"
  command_exists npm || die "npm is still missing after installation"
  command_exists npx || die "npx is still missing after installation"
}

resolve_opencode_bin() {
  if command_exists opencode; then
    OPENCODE_BIN=$(command -v opencode)
    return 0
  fi

  if [ -x "$HOME/.local/bin/opencode" ]; then
    OPENCODE_BIN="$HOME/.local/bin/opencode"
    return 0
  fi

  if command_exists npm; then
    NPM_PREFIX=$(npm prefix -g 2>/dev/null || true)
    if [ -n "$NPM_PREFIX" ] && [ -x "$NPM_PREFIX/bin/opencode" ]; then
      OPENCODE_BIN="$NPM_PREFIX/bin/opencode"
      return 0
    fi
  fi

  return 1
}

ensure_opencode() {
  if resolve_opencode_bin; then
    log "OpenCode found at $OPENCODE_BIN"
    return 0
  fi

  if [ "$DRY_RUN" -eq 1 ]; then
    OPENCODE_BIN="opencode"
    log "OpenCode is missing and would be installed via npm"
    return 0
  fi

  [ "$SKIP_OPENCODE" -eq 0 ] || die "OpenCode is missing and --skip-opencode was used"

  ensure_node_toolchain
  log "Installing OpenCode via npm"
  if ! run_cmd "npm install -g opencode-ai@$OPENCODE_VERSION"; then
    warn "Global npm install failed, trying a user-local npm prefix"
    mkdir -p "$HOME/.local"
    run_cmd "npm install -g --prefix '$HOME/.local' opencode-ai@$OPENCODE_VERSION"
  fi

  resolve_opencode_bin || die "OpenCode installation finished but binary is not available in PATH"
}

ensure_clipboard_support() {
  [ "$SKIP_DEPS" -eq 0 ] || return 0

  case "$PLATFORM" in
    linux)
      if [ "$SESSION_TYPE" = "wayland" ]; then
        if ! command_exists wl-paste; then
          if [ "$DRY_RUN" -eq 1 ]; then
            log "wl-paste is missing and would be installed via wl-clipboard"
            return 0
          fi
          [ -n "$PACKAGE_MANAGER" ] || {
            warn "wl-paste is missing and no package manager is available"
            return 0
          }
          log "Installing wl-clipboard"
          pkg_install wl-clipboard
        fi
      elif [ "$SESSION_TYPE" = "headless" ]; then
        warn "Headless Linux session detected; clipboard helper installation is skipped"
      else
        if ! command_exists xclip; then
          if [ "$DRY_RUN" -eq 1 ]; then
            log "xclip is missing and would be installed"
            return 0
          fi
          [ -n "$PACKAGE_MANAGER" ] || {
            warn "xclip is missing and no package manager is available"
            return 0
          }
          log "Installing xclip"
          pkg_install xclip
        fi
      fi
      ;;
    macos)
      if ! command_exists pngpaste; then
        if [ "$DRY_RUN" -eq 1 ]; then
          log "pngpaste is missing and would be installed when Homebrew is available"
          return 0
        fi
        if [ "$PACKAGE_MANAGER" = "brew" ]; then
          log "Installing pngpaste"
          pkg_install pngpaste
        else
          warn "pngpaste is not installed. Clipboard image support will be unavailable until it is installed manually."
        fi
      fi
      ;;
    wsl)
      warn "WSL bootstrap is supported. Clipboard image support is best-effort and may still require manual setup on the host side."
      ;;
  esac
}

backup_target() {
  if [ ! -e "$TARGET_DIR" ]; then
    return 0
  fi

  if [ "$DRY_RUN" -eq 1 ]; then
    if [ "$SKIP_BACKUP" -eq 1 ]; then
      log "Would replace existing target without backup: $TARGET_DIR"
    else
      log "Would back up existing target: $TARGET_DIR"
    fi
    return 0
  fi

  if [ "$SKIP_BACKUP" -eq 1 ]; then
    [ "$FORCE" -eq 1 ] || die "Target directory exists. Use --force with --skip-backup to replace it"
    warn "Replacing existing target without backup"
    rm -rf "$TARGET_DIR"
    return 0
  fi

  BACKUP_PATH="$TARGET_DIR.backup.$(date +%Y%m%d-%H%M%S)"
  log "Backing up existing config to $BACKUP_PATH"
  mv "$TARGET_DIR" "$BACKUP_PATH"
}

deploy_bundle() {
  DESTINATION="$1"

  if [ "$DRY_RUN" -eq 1 ]; then
    log "Would copy bundle into $DESTINATION"
    return 0
  fi

  log "Copying bundle into $DESTINATION"
  rm -rf "$DESTINATION"
  mkdir -p "$DESTINATION"
  cp -R "$BUNDLE_DIR"/. "$DESTINATION"
}

verify_bundle_files() {
  VERIFY_DIR="$1"
  while IFS= read -r RELATIVE || [ -n "$RELATIVE" ]; do
    [ -n "$RELATIVE" ] || continue
    [ -f "$VERIFY_DIR/$RELATIVE" ] || die "Missing installed file: $RELATIVE"
  done < "$BUNDLE_DIR/MANIFEST.txt"
}

calc_sha256() {
  FILE_PATH="$1"
  if command_exists sha256sum; then
    sha256sum "$FILE_PATH" | awk '{print $1}'
  else
    shasum -a 256 "$FILE_PATH" | awk '{print $1}'
  fi
}

output_contains() {
  HAYSTACK=$1
  NEEDLE=$2
  case "$HAYSTACK" in
    *"$NEEDLE"*)
      return 0
      ;;
    *)
      return 1
      ;;
  esac
}

verify_bundle_checksums() {
  CHECKSUM_FILE="$BUNDLE_DIR/checksums.txt"
  [ -f "$CHECKSUM_FILE" ] || die "Bundle is missing checksums.txt"

  while IFS= read -r LINE || [ -n "$LINE" ]; do
    [ -n "$LINE" ] || continue
    EXPECTED_HASH=$(printf '%s' "$LINE" | awk '{print $1}')
    RELATIVE_PATH=$(printf '%s' "$LINE" | awk '{print $2}')
    ACTUAL_HASH=$(calc_sha256 "$VERIFY_DIR/$RELATIVE_PATH")
    [ "$EXPECTED_HASH" = "$ACTUAL_HASH" ] || die "Checksum mismatch for $RELATIVE_PATH"
  done < "$CHECKSUM_FILE"
}

verify_install() {
  VERIFY_DIR="$1"

  if [ "$DRY_RUN" -eq 1 ]; then
    log "Dry-run mode: verification is skipped"
    return 0
  fi

  log "Running verification"
  verify_bundle_files "$VERIFY_DIR"
  verify_bundle_checksums
  resolve_opencode_bin || die "Verification requires an existing opencode installation"

  AGENTS_OUTPUT=$(cd "$VERIFY_DIR" && OPENCODE_CONFIG="$VERIFY_DIR/opencode.json" OPENCODE_CONFIG_DIR="$VERIFY_DIR" $OPENCODE_BIN agent list 2>/dev/null || true)
  output_contains "$AGENTS_OUTPUT" 'fast (primary)' || die "Agent list does not include fast"
  output_contains "$AGENTS_OUTPUT" 'build (primary)' || die "Agent list does not include build"
  output_contains "$AGENTS_OUTPUT" 'plan (primary)' || die "Agent list does not include plan"
  output_contains "$AGENTS_OUTPUT" 'deep (primary)' || die "Agent list does not include deep"
  output_contains "$AGENTS_OUTPUT" 'project-bootstrapper (subagent)' || die "Agent list does not include project-bootstrapper"
  output_contains "$AGENTS_OUTPUT" 'grounded-researcher (subagent)' || die "Agent list does not include grounded-researcher"
  output_contains "$AGENTS_OUTPUT" 'loop-orchestrator (subagent)' || die "Agent list does not include loop-orchestrator"
  output_contains "$AGENTS_OUTPUT" 'project-evolver (subagent)' || die "Agent list does not include project-evolver"

  MCP_OUTPUT=$(cd "$VERIFY_DIR" && OPENCODE_CONFIG="$VERIFY_DIR/opencode.json" OPENCODE_CONFIG_DIR="$VERIFY_DIR" $OPENCODE_BIN mcp list 2>/dev/null || true)
  printf '%s\n' "$MCP_OUTPUT" | grep -q 'playwright' || die "MCP list does not include playwright"
  printf '%s\n' "$MCP_OUTPUT" | grep -q 'context7' || die "MCP list does not include context7"

  CONFIG_OUTPUT=$(cd "$VERIFY_DIR" && OPENCODE_CONFIG="$VERIFY_DIR/opencode.json" OPENCODE_CONFIG_DIR="$VERIFY_DIR" $OPENCODE_BIN debug config 2>/dev/null || true)
  printf '%s\n' "$CONFIG_OUTPUT" | grep -q 'openai/gpt-5.4' || die "Resolved config does not contain gpt-5.4"
  printf '%s\n' "$CONFIG_OUTPUT" | grep -q 'anthropic' || die "Resolved config does not contain anthropic provider configuration"

  grep -q 'model: openai/gpt-5.4' "$VERIFY_DIR/agents/fast.md" || die "fast agent model is incorrect"
  grep -q 'model: anthropic/claude-sonnet' "$VERIFY_DIR/agents/implementer.md" || die "implementer agent model is incorrect"
  grep -q 'model: anthropic/claude-opus' "$VERIFY_DIR/agents/final-reviewer.md" || die "final-reviewer agent model is incorrect"
}

promote_stage() {
  STAGE_DIR="$1"
  ROLLBACK_SOURCE=""

  if [ "$DRY_RUN" -eq 1 ]; then
    log "Would promote $STAGE_DIR to $TARGET_DIR"
    return 0
  fi

  if [ -e "$TARGET_DIR" ]; then
    backup_target
    if [ "$SKIP_BACKUP" -eq 0 ]; then
      ROLLBACK_SOURCE="$BACKUP_PATH"
    fi
  fi

  if ! mv "$STAGE_DIR" "$TARGET_DIR"; then
    if [ -n "$ROLLBACK_SOURCE" ] && [ -e "$ROLLBACK_SOURCE" ] && [ ! -e "$TARGET_DIR" ]; then
      warn "Promotion failed, restoring backup"
      mv "$ROLLBACK_SOURCE" "$TARGET_DIR"
    fi
    die "Failed to promote staged bundle into $TARGET_DIR"
  fi
}

print_next_steps() {
  cat <<EOF

Bootstrap complete.

Next steps:
  1. opencode auth login
  2. opencode auth list
  3. opencode mcp list
  4. opencode run --agent fast "Reply only with OK"

Installed target:
  $TARGET_DIR

If you use VS Code, start OpenCode from the integrated terminal to let the IDE extension install automatically.
EOF
}

main() {
  parse_args "$@"
  preflight

  if [ "$VERIFY_ONLY" -eq 1 ]; then
    verify_install "$TARGET_DIR"
    print_next_steps
    exit 0
  fi

  if [ "$FORCE" -eq 0 ] && [ "$SKIP_BACKUP" -eq 1 ] && [ -e "$TARGET_DIR" ]; then
    die "Refusing to replace an existing target without backup unless --force is set"
  fi

  ensure_node_toolchain
  ensure_opencode
  ensure_clipboard_support
  STAGE_DIR="$TARGET_DIR.staging.$$"
  trap 'rm -rf "$STAGE_DIR"' EXIT INT TERM
  deploy_bundle "$STAGE_DIR"
  verify_install "$STAGE_DIR"
  promote_stage "$STAGE_DIR"
  print_next_steps
}

main "$@"
