# Creative Minds — Runbook

End-to-end guide to building a story from a one-line brief through to an
exported MP4, using the open-source pipeline:

```
  ── needs Claude ──┐┌────────────── no Claude (deterministic Python) ──────────────
Script (Claude)      →  images   →  voice   →  music    →  motion + captions  →  final.mp4
   story-forge          image-      voice-     music-       video-forge
                        forge       forge      forge
                        (flux)      (qwen3)    (musicgen)   (still + remotion)
```

**Two ways to run it:**
- **With Claude** — the full `bin/creative-minds story create` writes the story
  *and* generates all the media (§3). Story-forge's ~13 reasoning stages run as
  headless `claude -p`.
- **Without Claude** — once the story-forge **package** exists, the four media
  forges are pure Python and need no Claude. Run `scripts/media-pipeline.sh`
  (§3C) to go package → `final.mp4` offline.

Everything runs **locally**. The only thing that reaches the network is the
`claude` CLI (story-writing stages only) and, if you opt in, the one-time
open-source model downloads for the real engines.

---

## 0. TL;DR

```bash
cd /Applications/creative-minds

# fastest path — mock media engines, runs offline in a few minutes:
bin/creative-minds story create --auto "a 60-second emotional story about a daughter calling her father"

# WITH CLAUDE — the fullest real stack that runs on this Mac:
#   FLUX images · Qwen3 voice · MusicGen score · Remotion motion · whisper captions
# (--engines local already = flux + qwen3 + still + remotion + whisper; the two
#  flags below pick the Qwen3 speaker and add a real MusicGen score.)
bin/creative-minds story create --auto \
  --style handwritten-ink-storybook \
  --engines local --voice-name ryan --music musicgen \
  "<your brief>"

# WITHOUT CLAUDE — media-only, on an already-created project (§3C):
scripts/media-pipeline.sh STORY-0006
```

Your export lands at `projects/STORY-NNNN/video/final.mp4` (a 1080×1920 captioned MP4).

---

## 1. Prerequisites

| Need | For | Check |
|---|---|---|
| `claude` CLI, authenticated | story-forge stages (headless reasoning) | `command -v claude` |
| `ffmpeg` + `ffprobe` | all video/audio assembly | `ffmpeg -version` |
| Python 3 | the orchestrator (dependency-free) | `python3 --version` |
| Python 3.12 or 3.13 | **real** voice/music/whisper engines (PyTorch has no 3.15 wheels) | `python3.12 --version` |
| Node.js (`npx`) | the Remotion renderer | `node --version` |

The mock pipeline needs only the first three. Real engines need 3.12 + the
per-forge setup in §6.

---

## 2. One-time setup

### Mock path (works offline, no models)
Nothing to install beyond the prerequisites. Optionally enable nicer captions
on a minimal ffmpeg build:

```bash
cd /Applications/creative-minds/video-forge && ./bootstrap.sh    # Pillow + faster-whisper venv
```

### Real engines (opt-in, per forge)
```bash
cd /Applications/creative-minds
# images (FLUX.1-schnell) — needs a Python 3.12 venv + a one-time gated-HF accept:
python3.12 -m venv image-forge/.venv-flux && image-forge/.venv-flux/bin/pip install mflux
image-forge/.venv-flux/bin/hf auth login     # after accepting FLUX.1-schnell on huggingface.co
# voice (Qwen3-TTS, expressive) and music (MusicGen) via MLX:
voice-forge/.venv/bin/pip install mlx-audio soundfile
music-forge/.venv/bin/pip install mlx-audiocraft sentencepiece
# the already-scripted ones:
voice-forge/bootstrap.sh      # Kokoro-82M voice (+ espeak-ng)   — VERIFIED on this Mac
video-forge/bootstrap.sh      # Pillow captions + faster-whisper — VERIFIED on this Mac
(cd video-forge/remotion && npm install)   # Remotion renderer   — VERIFIED on this Mac
music-forge/bootstrap.sh      # ACE-Step — installs, but needs a GPU / >24GB RAM to run
```

See §7 for what each one does, its download size, and the hardware limits.

---

## 3. Create and run a story

### A. One shot (create + run the whole pipeline)
```bash
bin/creative-minds story create --auto "your brief here"
```

### B. Create first, run later
```bash
bin/creative-minds story create "your brief here"      # prints the new STORY-NNNN id
bin/creative-minds story run STORY-0004                # run all pending stages
```

**Input modes** (auto-detected by the first stage):
- *brief* — a short prompt: `"write about grief"`
- *premise/story* — a full narrative you pass is preserved, not reinvented.

**Pick a visual style** (147 presets):
```bash
bin/creative-minds styles
bin/creative-minds story create --auto --style watercolor-storybook "..."
```

The first run takes a few minutes — story-forge runs ~13 reasoning stages with
quality gates and bounded rewrites before any media is generated.

### C. Without Claude — media-only pipeline

The story-writing half needs `claude`; the media half does not. Once a project
has a story-forge **package** (`projects/STORY-NNNN/reports/package.json`) — from
an earlier `story create`, or hand-authored to the package schema — generate all
the media with no Claude at all:

```bash
# image → voice → music → motion MP4, offline.
# Defaults: flux  qwen3  mock(music)  still  remotion  whisper  — same as --engines local.
scripts/media-pipeline.sh STORY-0006

# override engines positionally: image voice music clip renderer captions
scripts/media-pipeline.sh STORY-0006 mock mock mock mock ffmpeg mock   # all-mock, fastest
VOICE_NAME=eric scripts/media-pipeline.sh STORY-0006                    # pick a Qwen3 speaker
```

Under the hood it just calls each forge directly (this *is* the no-Claude
pipeline, if you prefer to run the steps by hand):

```bash
P=projects/STORY-0006
(cd image-forge && python3 -m imageforge run "$PWD/../$P" --provider flux)
(cd voice-forge && ./vf run --provider qwen3 --voice ryan "$PWD/../$P")
(cd music-forge && ./vf run --provider musicgen "$PWD/../$P")
(cd video-forge && ./vf run --clip still --renderer remotion --captions whisper "$PWD/../$P")
```

Equivalently, `bin/creative-minds story run-stage STORY-0006 <stage>` re-runs a
single media stage (`generate-images`, `generate-voice`, `generate-music`,
`compose-video`) using the engines frozen into `project.json` — also no Claude,
since those four stages are `exec`, not `claude`, stages.

---

## 4. Choosing engines

```bash
bin/creative-minds providers          # list engines, presets, and current defaults
```

**Presets** (`--engines <name>`):

| Preset | image | voice | music | clip | renderer | captions | Notes |
|---|---|---|---|---|---|---|---|
| `mock` (default) | mock | mock | mock | mock | ffmpeg | mock | fully offline, fast |
| `local` | flux | qwen3 | mock | still | remotion | whisper | **best that runs on this Mac** ✅ (same as `media-pipeline.sh` defaults) |
| `real` | flux | qwen3 | acestep | wan | remotion | whisper | full stack — acestep/wan need a GPU/bigger box |

`--engines local` and `scripts/media-pipeline.sh` now use the **same** engines
(flux · qwen3 · mock music · still · remotion · whisper), so the with-Claude and
without-Claude paths produce media the same way. Add `--music musicgen` for a
real score (CC-BY-NC, non-commercial), or `--voice-name <speaker>` to pick a
Qwen3 voice.

**Or mix individual engines** (`--image --voice --voice-name --music --clip --renderer --captions`):
```bash
bin/creative-minds story create --auto --image flux --voice qwen3 --voice-name ryan \
  --music musicgen --clip still --renderer remotion --captions whisper "..."
```

A selected engine that isn't installed fails **only that stage**, at run time,
with a clear "install X" message — the rest of the pipeline is unaffected.

**Verified engine status (Apple Silicon M4 / 24 GB):**
- ✅ **flux** (image, FLUX.1-schnell via mflux, q4) — real, ~10 GB peak, ~3 min/image.
  Apache-2.0, but the HF repo is **gated**: accept access once at
  huggingface.co/black-forest-labs/FLUX.1-schnell and `hf auth login`.
- ✅ **qwen3** (voice, Qwen3-TTS-1.7B via mlx-audio) — real, warm, with emotion
  control via its `instruct`. Speakers: serena, vivian, uncle_fu, ryan, aiden,
  ono_anna, sohee, eric, dylan.
- ✅ **musicgen** (music, MusicGen-small via mlx-audiocraft) — real score.
  NOTE: MusicGen weights are **CC-BY-NC** (non-commercial use only).
- ✅ **still** (clip) — passthrough that lets `remotion` animate the stills
  natively (Ken Burns + drift + paper dissolves). Pair with `--renderer remotion`.
- ✅ kokoro (voice), whisper (captions), remotion (renderer) — real, run fine.
- ⚠️ acestep (music) — installs and loads, but the 3.5B model exceeds 24 GB RAM
  and thrashes swap. Needs a CUDA GPU or a larger-RAM machine (use `musicgen`).
- ❌ wan (clip) — needs ComfyUI + Wan 2.2 weights; impractical on Mac (use `still` or `mock`).

---

## 5. Monitor, resume, re-run

```bash
bin/creative-minds story status STORY-0004      # per-stage state + engines in use
bin/creative-minds story run STORY-0004         # resume from wherever it stopped
bin/creative-minds story run-stage STORY-0004 compose-video   # re-run one stage
bin/creative-minds validate STORY-0004 compose-video          # re-check a stage's output
```

Every stage is **resumable from disk** — if one fails or you Ctrl-C, `story
run` picks up at the first unfinished stage. Stages have bounded retries, and a
failed story-quality or scene-continuity gate triggers a bounded rewrite loop
before the project is marked `needs_human`.

**The 17 stages, in order:**
```
context-analyzer → creative-direction → concepts → select-concept →
story-draft → story-critic → finalize → entity-bibles → visual-bible →
scene-planning → scene-critic → image-prompts → package →
generate-images → generate-voice → generate-music → compose-video
```
(`concepts`/`select-concept` are skipped when you supply a full story.)

---

## 6. Outputs — where everything lives

Per project under `projects/STORY-NNNN/`:

| Path | What |
|---|---|
| `video/final.mp4` | **the export** — 1080×1920 captioned MP4 |
| `video/captions.json` / `.srt` | word-level caption timings |
| `video/clips/scene-NNN.mp4` | per-scene motion clips |
| `audio/voice/scene-NNN.wav` | per-scene narration |
| `audio/music.wav` | the score |
| `images/scene-NNN.png` | scene stills |
| `story/final.json` | the approved script |
| `reports/*-package.json` | the hand-off contracts between forges |
| `project.json` | the pipeline state machine (stages, attempts, engines) |

---

## 7. Real-engine setup details

Real engines live in a **per-forge `.venv` built on Python 3.12** (PyTorch has
no 3.15 wheels), reached through each forge's `./vf` launcher. If the venv isn't
there, the forge falls back to system python + the mock engine — so real setup
is always optional and never breaks the mock path.

| Engine | Setup | First-run download | Hardware |
|---|---|---|---|
| flux (image) | `python3.12 -m venv image-forge/.venv-flux && image-forge/.venv-flux/bin/pip install mflux`; accept the gated HF repo + `hf auth login` | ~31 GB FLUX.1-schnell | ~10 GB peak at q4 ✅ |
| qwen3 (voice) | `voice-forge/.venv/bin/pip install mlx-audio soundfile` | ~1.5 GB (1.7B 6-bit) | CPU/MPS ✅ |
| kokoro (voice) | `voice-forge/bootstrap.sh` | ~330 MB model | runs on CPU/MPS ✅ |
| musicgen (music) | `music-forge/.venv/bin/pip install mlx-audiocraft sentencepiece` | ~2 GB MusicGen-small | CPU/MPS ✅ (CC-BY-NC) |
| whisper (captions) | `video-forge/bootstrap.sh` | ~140 MB `base` model | CPU ✅ |
| remotion (renderer) | `cd video-forge/remotion && npm install` | ~140 MB Chromium shell | ✅ |
| still (clip) | none (passthrough; use with remotion) | — | ✅ |
| acestep (music) | `music-forge/bootstrap.sh` | ~3.5 GB checkpoint | **GPU or >24 GB RAM** ⚠️ |
| wan (clip) | separate ComfyUI + Wan 2.2 workflow | tens of GB | GPU; impractical on Mac ❌ |

---

## 8. Troubleshooting

**`✗ provider 'kokoro' unavailable: ... pip install ...`**
That engine isn't installed. Run the forge's `bootstrap.sh`, or drop back to
`--voice mock` (etc.). Only that stage is affected.

**Captions not burned (⚠ in compose-video output)**
Your ffmpeg lacks the text filters (libass/libfreetype). Fix: run
`video-forge/bootstrap.sh` (adds a Pillow venv → captions burn via PNG overlay
on any ffmpeg), or use `--renderer remotion`. Timings are always written to
`video/captions.json` regardless.

**whisper crashes with `open() got an unexpected keyword argument 'metadata_errors'`**
PyAV too new for faster-whisper. Pinned by `bootstrap.sh`:
`video-forge/.venv/bin/pip install --only-binary=av 'av==13.1.0'`.

**Remotion: `Can only download URLs starting with http:// or https://`**
Assets must be staged into `remotion/public/` — the renderer does this
automatically. If you call Remotion by hand, copy clips/music into
`video-forge/remotion/public/<project>/` and use `staticFile()`.

**`npm install` fails with `EACCES`/`EEXIST` in `~/.npm/_cacache`**
Corrupted npm cache. Use a fresh one:
`npm install --cache /tmp/npm-cache`.

**ACE-Step killed with no error / machine swapping hard**
OOM — the 3.5B model exceeds 24 GB RAM. There's no fix on this hardware; use
`--music mock` or run music-forge on a GPU box. If the Mac feels sluggish after
an attempt, a reboot clears the swap.

**A stage keeps failing validation**
`bin/creative-minds validate STORY-NNNN <stage>` shows the schema errors.
Stages auto-retry twice with the errors fed back; persistent failure marks the
project `needs_human` (see `story status`).

---

## 9. Command reference

```bash
bin/creative-minds story create [--auto] [--style <slug>] [--engines <preset>]
      [--image m] [--voice m] [--voice-name n] [--music m] [--clip m] [--renderer m] [--captions m] "<brief>"
scripts/media-pipeline.sh <id> [image voice music clip renderer captions]   # no-Claude media pipeline
bin/creative-minds story run <id>                 # run/resume pending stages
bin/creative-minds story run-stage <id> <stage>   # (re)run one stage
bin/creative-minds story status <id>              # pipeline state + engines
bin/creative-minds validate <id> <stage>          # validate a stage's output
bin/creative-minds modules                        # list discovered forges
bin/creative-minds styles                         # list the 147 visual styles
bin/creative-minds providers                      # list engines, presets, defaults
```

---

### Security / data note
Everything reads and writes only inside `projects/<id>/` and the forge
directories. The mock pipeline makes no network calls; real engines download
open-source model weights and run entirely on-device (nothing is uploaded).
The `claude` CLI sends your brief/story text to Anthropic for the writing
stages. No services are exposed and no authentication is created. Outputs are
local MP4/WAV/JSON of your own story content.
