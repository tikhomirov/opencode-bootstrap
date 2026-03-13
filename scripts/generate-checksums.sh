#!/bin/sh

set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
PROJECT_DIR=$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)
BUNDLE_DIR="$PROJECT_DIR/bundle"
OUTPUT_FILE="$BUNDLE_DIR/checksums.txt"
CHECK_ONLY=0

while [ "$#" -gt 0 ]; do
  case "$1" in
    --check)
      CHECK_ONLY=1
      ;;
    *)
      printf 'Unknown option: %s\n' "$1" >&2
      exit 1
      ;;
  esac
  shift
done

calc_sha256() {
  FILE_PATH="$1"
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$FILE_PATH" | awk '{print $1}'
  else
    shasum -a 256 "$FILE_PATH" | awk '{print $1}'
  fi
}

TMP_FILE=$(mktemp)
trap 'rm -f "$TMP_FILE"' EXIT INT TERM

cd "$BUNDLE_DIR"

MANIFEST_FILE="$BUNDLE_DIR/MANIFEST.txt"
[ -f "$MANIFEST_FILE" ] || { printf 'Bundle is missing MANIFEST.txt\n' >&2; exit 1; }

while IFS= read -r RELATIVE || [ -n "$RELATIVE" ]; do
  [ -n "$RELATIVE" ] || continue
  case "$RELATIVE" in checksums.txt) continue ;; esac
  [ -f "$RELATIVE" ] || { printf 'Missing file listed in MANIFEST.txt: %s\n' "$RELATIVE" >&2; exit 1; }
  HASH=$(calc_sha256 "$RELATIVE")
  printf '%s  %s\n' "$HASH" "$RELATIVE"
done < "$MANIFEST_FILE" > "$TMP_FILE"

if [ "$CHECK_ONLY" -eq 1 ]; then
  if cmp -s "$TMP_FILE" "$OUTPUT_FILE"; then
    printf 'checksums.txt is up to date\n'
    exit 0
  fi

  printf 'checksums.txt is outdated\n' >&2
  exit 1
fi

mv "$TMP_FILE" "$OUTPUT_FILE"
printf 'Updated %s\n' "$OUTPUT_FILE"
