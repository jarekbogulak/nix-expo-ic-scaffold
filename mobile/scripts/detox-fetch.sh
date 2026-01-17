#!/usr/bin/env bash
set -euo pipefail

# Downloads latest EAS dev client build and prepares Detox binary paths.
# Usage: bash scripts/detox-fetch.sh ios|android

PLATFORM=${1:-}
if [[ "$PLATFORM" != "ios" && "$PLATFORM" != "android" ]]; then
  echo "Usage: $0 ios|android"
  exit 1
fi

ROOT_DIR=$(cd "$(dirname "$0")/.." && pwd)
BIN_DIR="$ROOT_DIR/bin"
mkdir -p "$BIN_DIR"

echo "[detox-fetch] Using EAS to download latest $PLATFORM dev client build..."

if ! command -v npx >/dev/null; then
  echo "npx not found (needs Node.js)"; exit 1;
fi

if [[ "$PLATFORM" == "ios" ]]; then
  TARBALL="$BIN_DIR/ios-build.tar.gz"
  rm -f "$TARBALL"
  npx --yes eas-cli build:download --platform ios --latest --path "$TARBALL"
  echo "[detox-fetch] Extracting $TARBALL ..."
  tar -xzf "$TARBALL" -C "$BIN_DIR"
  # Find first .app
  APP_PATH=$(find "$BIN_DIR" -maxdepth 2 -type d -name "*.app" | head -n1 || true)
  if [[ -z "${APP_PATH:-}" ]]; then
    echo "[detox-fetch] Could not locate .app in $BIN_DIR after extraction"; exit 1;
  fi
  rm -rf "$BIN_DIR/ExpoDevClient.app"
  mv "$APP_PATH" "$BIN_DIR/ExpoDevClient.app"
  echo "[detox-fetch] Prepared iOS app at bin/ExpoDevClient.app"
else
  APK_PATH="$BIN_DIR/ExpoDevClient.apk"
  rm -f "$APK_PATH"
  npx --yes eas-cli build:download --platform android --latest --path "$APK_PATH"
  echo "[detox-fetch] Prepared Android APK at bin/ExpoDevClient.apk"
fi

echo "[detox-fetch] Done. Ensure .detoxrc.js binaryPath matches bin/ExpoDevClient.*"

