#!/usr/bin/env bash
set -euo pipefail

# One-click installer, updater, and uninstaller for Antigravity CoT Translator (macOS / Linux).
# Installs into: ~/.gemini/config/plugins/cot-translator
# Always preserves user data in: ~/.gemini/antigravity/plugin_data/cot-translator

PLUGIN_ID="cot-translator"
PLUGINS_ROOT="${HOME}/.gemini/config/plugins"
TARGET_DIR="${PLUGINS_ROOT}/${PLUGIN_ID}"
DATA_DIR="${HOME}/.gemini/antigravity/plugin_data/${PLUGIN_ID}"
REPO_URL="https://github.com/zjj1280637679-ship-it/antigravity-cot-translator"
REF="main"
UNINSTALL=0

while [ "$#" -gt 0 ]; do
  case "$1" in
    --uninstall)
      UNINSTALL=1
      shift
      ;;
    --ref)
      REF="${2:-main}"
      shift 2
      ;;
    --repo)
      REPO_URL="${2:-$REPO_URL}"
      shift 2
      ;;
    -h|--help)
      echo "Usage: $0 [--uninstall] [--ref <branch-or-tag>]"
      exit 0
      ;;
    *)
      echo "[cot-translator] Unknown argument: $1" >&2
      exit 1
      ;;
  esac
done

if [ "$UNINSTALL" -eq 1 ]; then
  if [ -d "$TARGET_DIR" ]; then
    echo "[cot-translator] Removing plugin directory: $TARGET_DIR"
    rm -rf "$TARGET_DIR"
    echo "[cot-translator] Plugin removed."
  else
    echo "[cot-translator] Plugin directory not found: $TARGET_DIR"
  fi
  echo "[cot-translator] User data preserved at: $DATA_DIR"
  echo "Restart Antigravity to complete removal."
  exit 0
fi

# 1. Verify Node.js >= 20
if ! command -v node >/dev/null 2>&1; then
  echo "[cot-translator] Error: Node.js >= 20 is required but was not found on PATH." >&2
  exit 1
fi

NODE_VER="$(node -v | tr -d '[:space:]')"
NODE_MAJOR="$(printf '%s' "$NODE_VER" | sed -E 's/^v([0-9]+).*/\1/')"
if [ -n "$NODE_MAJOR" ] && [ "$NODE_MAJOR" -lt 20 ]; then
  echo "[cot-translator] Error: Node.js >= 20 is required (found $NODE_VER)." >&2
  exit 1
fi
echo "[cot-translator] Detected Node.js $NODE_VER"

# 2. Prepare staging directory
mkdir -p "$PLUGINS_ROOT"
STAGE_DIR="$(mktemp -d "${TMPDIR:-/tmp}/cot-translator-install.XXXXXX")"
cleanup() {
  rm -rf "$STAGE_DIR"
}
trap cleanup EXIT

SOURCE_ROOT=""
if command -v git >/dev/null 2>&1; then
  echo "[cot-translator] Cloning ${REPO_URL} (ref: ${REF}) via git..."
  git clone --depth 1 --branch "$REF" "${REPO_URL}.git" "${STAGE_DIR}/repo"
  SOURCE_ROOT="${STAGE_DIR}/repo"
elif command -v curl >/dev/null 2>&1 && command -v tar >/dev/null 2>&1; then
  case "$REF" in
    v[0-9]*) TAR_URL="${REPO_URL}/archive/refs/tags/${REF}.tar.gz" ;;
    *) TAR_URL="${REPO_URL}/archive/refs/heads/${REF}.tar.gz" ;;
  esac
  echo "[cot-translator] git not found; downloading ${TAR_URL}..."
  mkdir -p "${STAGE_DIR}/extracted"
  curl -fsSL "$TAR_URL" | tar -xz -C "${STAGE_DIR}/extracted"
  SOURCE_ROOT="$(find "${STAGE_DIR}/extracted" -mindepth 1 -maxdepth 1 -type d | head -n 1)"
  if [ -z "$SOURCE_ROOT" ]; then
    echo "[cot-translator] Error: Failed to locate extracted archive root." >&2
    exit 1
  fi
else
  echo "[cot-translator] Error: Neither git nor curl+tar is available." >&2
  exit 1
fi

# 3. Copy runtime plugin files into target directory (preserving user plugin_data)
rm -rf "$TARGET_DIR"
mkdir -p "$TARGET_DIR"

for item in plugin.json hooks.json package.json LICENSE README.md README.zh-CN.md assets hooks lib sidecars skills tests; do
  if [ -e "${SOURCE_ROOT}/${item}" ]; then
    cp -R "${SOURCE_ROOT}/${item}" "${TARGET_DIR}/${item}"
  fi
done

echo "[cot-translator] Installed CoT Translator into: $TARGET_DIR"
echo "[cot-translator] User settings, API keys & cache remain safely in: $DATA_DIR"
echo ""
echo "Next steps:"
echo "  1. Restart or reload Antigravity so it discovers the updated plugin."
echo "  2. Run /cot-translator or open the \"CoT Translator\" Aux-Pane in the sidebar."
