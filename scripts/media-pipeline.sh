#!/usr/bin/env bash
#
# media-pipeline.sh — run the pipeline WITHOUT Claude.
#
# The story-writing half (story-forge) needs the `claude` CLI. The media half
# does not: image / voice / music / video are deterministic Python `exec`
# stages. Given a story-forge package (reports/package.json) that already
# exists — from a previous `story create`, or hand-authored to the package
# schema — this script generates images → voice → music → the final motion MP4
# with no Claude involved.
#
# Usage:
#   scripts/media-pipeline.sh STORY-0006
#   scripts/media-pipeline.sh STORY-0006 mock mock mock mock ffmpeg mock   # all-mock, offline, fast
#   VOICE_NAME=eric scripts/media-pipeline.sh STORY-0006                   # pick a Qwen3 speaker
#
# Positional args (all optional; shown with their defaults):
#   $1 project   STORY-NNNN id or absolute path   (required)
#   $2 image     flux                             (mock | flux)
#   $3 voice     qwen3                            (mock | kokoro | qwen3)
#   $4 music     mock                             (mock | musicgen | acestep)
#                (musicgen is opt-in: its weights are CC-BY-NC, non-commercial)
#   $5 clip      still                            (mock | still | wan)
#   $6 renderer  remotion                         (ffmpeg | remotion)
#   $7 captions  whisper                          (mock | whisper)
# Env:
#   VOICE_NAME   Qwen3/kokoro speaker (default: ryan)
#
# A selected engine that is not installed fails only its stage with a clear
# capability-gap message — the same contract the orchestrator uses.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

PROJECT="${1:?usage: scripts/media-pipeline.sh STORY-NNNN [image voice music clip renderer captions]}"
case "$PROJECT" in
  /*) PDIR="$PROJECT" ;;
  *)  PDIR="$ROOT/projects/$PROJECT" ;;
esac

IMAGE="${2:-flux}"
VOICE="${3:-qwen3}"
MUSIC="${4:-mock}"
CLIP="${5:-still}"
RENDERER="${6:-remotion}"
CAPTIONS="${7:-whisper}"
VOICE_NAME="${VOICE_NAME:-ryan}"

if [ ! -f "$PDIR/reports/package.json" ]; then
  echo "✗ no $PDIR/reports/package.json" >&2
  echo "  The media pipeline consumes the story-forge package. Produce it first" >&2
  echo "  with Claude (bin/creative-minds story create ... up to the 'package'" >&2
  echo "  stage), or author reports/package.json by hand to the package schema." >&2
  exit 1
fi

echo "▶ media pipeline (no Claude) — $PDIR"
echo "  image=$IMAGE  voice=$VOICE($VOICE_NAME)  music=$MUSIC  clip=$CLIP  renderer=$RENDERER  captions=$CAPTIONS"

echo "① images →"
( cd image-forge && python3 -m imageforge run "$PDIR" --provider "$IMAGE" )

echo "② voice →"
( cd voice-forge && ./vf run --provider "$VOICE" --voice "$VOICE_NAME" "$PDIR" )

echo "③ music →"
( cd music-forge && ./vf run --provider "$MUSIC" "$PDIR" )

echo "④ video →"
( cd video-forge && ./vf run --clip "$CLIP" --renderer "$RENDERER" --captions "$CAPTIONS" "$PDIR" )

echo "✓ done → $PDIR/video/final.mp4"
