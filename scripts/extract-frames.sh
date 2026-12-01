#!/usr/bin/env bash
# Convert assets/coffee-master.mp4 into WebP frame sequences + frames-manifest.json.
# Thin wrapper around the cross-platform Node implementation (works on Windows, macOS, Linux).
# Uses system ffmpeg when available, otherwise the bundled ffmpeg-static binary.
set -euo pipefail
cd "$(dirname "$0")/.."
exec node scripts/extract-frames.mjs "$@"
