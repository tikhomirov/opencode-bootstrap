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

find . -type f ! -name checksums.txt | LC_ALL=C sort | while IFS= read -r ENTRY; do
  RELATIVE=${ENTRY#./}
  HASH=$(calc_sha256 "$RELATIVE")
  printf '%s  %s\n' "$HASH" "$RELATIVE"
done > "$TMP_FILE"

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
