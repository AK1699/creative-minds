# Creative Minds — Runbook

End-to-end guide to building a story from a one-line brief through to an
exported MP4, fully local. The whole pipeline is now **Claude-optional** — the
story/script stages run on a local LLM (Ollama) or on Claude; everything
downstream is deterministic Python + open-source models:

```
story / script     →  images   →  voice   →  music + SFX  →  video
story-forge           image-       voice-     music-          video-forge
(ollama | claude)     forge        forge      forge           (still + remotion)
                      (comfyui)     (kokoro)   (musicgen+sfx)  + cinematic layer
```

Everything runs on this machine (Apple-Silicon M4, 24 GB). Nothing is uploaded.

---

## 0. TL;DR

```bash
# fastest path — mock media engines, runs offline in minutes (structure only):
bin/creative-minds story create --engines mock --auto "a 30s story about rain"

# FULLY LOCAL, NO CLAUDE — the real stack that runs on this Mac:
#   Ollama story · ComfyUI images (SDXL + IP-Adapter + detailer) · Kokoro voice
#   · MusicGen score + AudioGen SFX · Remotion video (cinematic layer)
export COMFYUI_CKPT="sd_xl_base_1.0.safetensors" COMFYUI_PIXELS=524288
bin/creative-minds story create --engines local \
  --story-model qwen2.5:14b --voice kokoro --music musicgen \
  --auto "a 30-second emotional story about <your idea>"

# WITH CLAUDE for the writing (faster, higher story quality):
bin/creative-minds story create --engines local --story claude \
  --voice kokoro --music musicgen --auto "..."
```

---

## Setup — from scratch (one-time)

Do this once per machine. Skip straight to §1 if the engines are already installed.

### System tools
```bash
brew install ffmpeg node python@3.12 git     # ffmpeg is the one hard dependency
# Ollama: brew install ollama   (or from ollama.com)
```
> The real engines run in **Python 3.12** venvs — PyTorch has no 3.13+ wheels.

### The repo
```bash
git clone --recurse-submodules <repo-url> creative-minds
cd creative-minds          # already a git repo with submodules? → git submodule update --init --recursive
```

### Ollama (story engine)
```bash
ollama serve &
ollama pull qwen2.5:14b      # the model that reliably clears the critic gate
```

### ComfyUI (image engine) — the big one
```bash
git clone https://github.com/comfyanonymous/ComfyUI ~/comfyui
cd ~/comfyui
python3.12 -m venv venv
./venv/bin/pip install torch torchvision torchaudio
./venv/bin/pip install -r requirements.txt requests

# custom nodes: character consistency (IP-Adapter) + anatomy detailer (Impact Pack)
git clone https://github.com/cubiq/ComfyUI_IPAdapter_plus      custom_nodes/ComfyUI_IPAdapter_plus
git clone https://github.com/ltdrdata/ComfyUI-Impact-Pack      custom_nodes/ComfyUI-Impact-Pack
git clone https://github.com/ltdrdata/ComfyUI-Impact-Subpack   custom_nodes/ComfyUI-Impact-Subpack
./venv/bin/pip install ultralytics scikit-image dill
```

ComfyUI models (via the venv's `huggingface_hub`):
```bash
cd ~/comfyui && ./venv/bin/python - <<'PY'
from huggingface_hub import hf_hub_download as get
import shutil, os
M = "/Users/akash/comfyui/models"
def put(repo, file, sub, name=None):
    os.makedirs(f"{M}/{sub}", exist_ok=True)
    shutil.copy(get(repo, file), f"{M}/{sub}/{name or os.path.basename(file)}")
# image checkpoints
put("stabilityai/stable-diffusion-xl-base-1.0", "sd_xl_base_1.0.safetensors", "checkpoints")
put("RunDiffusion/Juggernaut-XL-v9", "Juggernaut-XL_v9_RunDiffusionPhoto_v2.safetensors",
    "checkpoints", "Juggernaut-XL_v9.safetensors")               # optional photoreal alt
# IP-Adapter (character consistency) + CLIP vision
put("h94/IP-Adapter", "sdxl_models/ip-adapter-plus_sdxl_vit-h.safetensors", "ipadapter")
put("h94/IP-Adapter", "sdxl_models/ip-adapter-plus-face_sdxl_vit-h.safetensors", "ipadapter")
put("h94/IP-Adapter", "models/image_encoder/model.safetensors", "clip_vision",
    "CLIP-ViT-H-14-laion2B-s32B-b79K.safetensors")
# detailer detectors
put("Bingsu/adetailer", "face_yolov8m.pt", "ultralytics/bbox")
put("Bingsu/adetailer", "hand_yolov8s.pt", "ultralytics/bbox")
print("comfyui models ready")
PY
```

### Forge engines (voice / music+SFX / captions / render)
```bash
cd /Applications/creative-minds
# each forge has a bootstrap.sh; or install directly into its 3.12 .venv:
voice-forge/.venv/bin/pip install kokoro soundfile         # voice
music-forge/.venv/bin/pip install mlx-audiocraft           # music + AudioGen SFX
video-forge/.venv/bin/pip install faster-whisper           # caption timings
cd video-forge/remotion && npm install                     # renderer
```
A missing engine only fails *its* stage (with a clear "install X" message) — so
you can set these up incrementally, and the `mock` path needs none of them.

---

## 1. Prerequisites

Two background services for the real local stack:

```bash
# Story/script brain — local LLM (skip if using --story claude)
ollama serve &
ollama pull qwen2.5:14b          # once; qwen2.5:14b clears the critic gate reliably

# Image engine — ComfyUI (SDXL + IP-Adapter + FaceDetailer)
cd ~/comfyui && ./venv/bin/python main.py \
  --listen 127.0.0.1 --port 8188 --use-split-cross-attention &
```

Check they're up:
```bash
curl -s http://localhost:11434/api/tags   >/dev/null && echo "ollama  up"
curl -s http://127.0.0.1:8188/system_stats >/dev/null && echo "comfyui up"
```

`ffmpeg` is the one hard system dependency (`brew install ffmpeg`). The mock
path needs none of the above.

---

## 2. Create and run a story

### A. One shot (create + run the whole pipeline)

```bash
export COMFYUI_CKPT="sd_xl_base_1.0.safetensors" COMFYUI_PIXELS=524288
bin/creative-minds story create --engines local \
  --story-model qwen2.5:14b --voice kokoro --music musicgen \
  --auto "a 30-second emotional story about <your idea>"
```
`--auto` runs every stage and prints the project id (`STORY-00NN`).

**Why the overrides:** the `local` preset defaults `voice=qwen3` (no working CLI
on this box) and `music=mock`, so pass `--voice kokoro --music musicgen` for
real narration + real music/SFX.

### B. Create first, run later
```bash
bin/creative-minds story create --engines local ... "<brief>"   # no --auto
bin/creative-minds story run STORY-00NN                          # run when ready
```

### Input modes
- `--auto "<brief>"` — invent everything from a one-line brief.
- `--idea "<premise>"` — develop a given premise.
- `--story "<narrative>"` — preserve + complete a full narrative (skips
  concept generation).

### Batches — many stories in parallel (`cm-queue`)
```bash
bin/cm-queue submit "a 30s story about rain" --count 5 --engines local
bin/cm-queue work --workers 2        # across projects; one IMAGE job at a time
bin/cm-queue status                  # ✓ done / ⚠ needs_human / ✗ failed / · queued
```
Concurrency is across projects (same-project stages race on `project.json`).
Keep image concurrency to 1 — ComfyUI serialises and 24 GB is tight.

### The four ways to vary a run
1. **By fidelity** (how real) — `--engines mock | local | real`, or `--story
   claude` for Claude writing + local media.
2. **By input** (how much you give it) — `--auto` / `--idea` / `--story`.
3. **One-shot vs staged** — `--auto` runs everything; omit it to `create` then
   `run` / `run-stage` yourself.
4. **One vs many** — a single `story create`, or `cm-queue` for batches.

### Recipes — copy-paste

```bash
# "Quick draft to check it works" — offline, dummy media, minutes
bin/creative-minds story create --engines mock --auto "a quiet story about rain"

# "Polished real local video, best quality" (the tuned watercolour stack)
export COMFYUI_CKPT="sd_xl_base_1.0.safetensors" COMFYUI_PIXELS=524288 CM_STAGE_TIMEOUT=5400
bin/creative-minds story create --engines local --story-model qwen2.5:14b \
  --voice kokoro --music musicgen --auto "<your brief>"

# "Fast real video" — photoreal checkpoint, skip the slow anatomy detailer
export COMFYUI_CKPT="Juggernaut-XL_v9.safetensors" COMFYUI_DETAILER=0
bin/creative-minds story create --engines local --story claude \
  --voice kokoro --music musicgen --auto "<your brief>"

# "Develop my premise" / "complete my story"
bin/creative-minds story create --engines local --idea "a girl keeps leaving an umbrella at a bus stop"
bin/creative-minds story create --engines local --story "Maya finds her father's old watch. <full narrative>"
```

---

## 3. Choosing engines

```bash
bin/creative-minds providers      # list engines, presets, and current defaults
```

**Presets** (`--engines <name>`):

| Preset | story | image | voice | music | clip | renderer | captions |
|---|---|---|---|---|---|---|---|
| `mock`  | mock | mock | mock | mock | mock | ffmpeg | mock |
| `local` | ollama | comfyui | qwen3* | mock* | still | remotion | whisper |
| `real`  | ollama | comfyui | qwen3* | acestep* | wan* | remotion | whisper |

\* On this box override to `--voice kokoro --music musicgen`. `acestep`/`wan`
need a bigger GPU and don't run here.

**Mix individual engines:** `--story --story-model --image --voice --music
--clip --renderer --captions`. An engine that isn't installed fails **only its
stage**, at run time, with a clear "install X" message.

### All flags (cheatsheet)
| Flag | What | Common values |
|---|---|---|
| `--engines` | preset (sets all engines at once) | `mock` · `local` · `real` |
| `--story` | story/script engine | `ollama` · `claude` · `mock` |
| `--story-model` | ollama model tag | `qwen2.5:14b` (best) · `llama3.1` (fast) |
| `--image` | image engine | `comfyui` · `flux` · `mock` |
| `--voice` | voice engine | `kokoro` · `mock` |
| `--music` | music engine | `musicgen` · `mock` |
| `--clip` | per-scene clip source | `still` · `mock` |
| `--renderer` | final assembler | `remotion` · `ffmpeg` |
| `--captions` | caption timing | `whisper` · `mock` |
| `--style <slug>` | art style | `bin/creative-minds styles` to browse |
| `--auto` / `--idea` / `--story` | input mode | brief / premise / full narrative |

Individual flags override whatever `--engines` set, so
`--engines local --music musicgen` = the `local` preset with real music.

### Verified engine status (M4 / 24 GB)
- ✅ **ollama** (story) — fully Claude-free; `--story-model qwen2.5:14b`
  (reliable) or `llama3.1` (faster, may stall at the critic gate).
- ✅ **comfyui** (image) — SDXL base (watercolour) with **IP-Adapter** character
  consistency + a **FaceDetailer/hand-detailer** anatomy pass. ~3–7 min/image.
- ✅ **kokoro** (voice) — real narration, plus distinct per-character voices for
  dialogue. (`qwen3` has no standalone CLI here — use kokoro.)
- ✅ **musicgen** (music) + **AudioGen** (SFX) via mlx-audiocraft — real score +
  per-scene sound effects. NOTE: MusicGen/AudioGen weights are **CC-BY-NC**
  (non-commercial only) — swap before commercial use.
- ✅ **whisper** (captions), **remotion** (renderer), **still** (clip) — real.
- ⚠️ **acestep** (music) — 3.5B exceeds 24 GB, thrashes swap. Use `musicgen`.
- ❌ **wan** (clip, real image-to-video) — needs a bigger GPU; use `still`.

### Image quality knobs (env vars — read by the ComfyUI provider)
| Var | Values |
|---|---|
| `COMFYUI_CKPT` | `sd_xl_base_1.0.safetensors` (watercolour) · `Juggernaut-XL_v9.safetensors` (photoreal, strong anatomy — no detailer needed) |
| `COMFYUI_PIXELS` | `524288` (~0.5 MP, memory-safe) … `1048576` (1 MP, crisp but thrashes with apps open) |
| `COMFYUI_DETAILER` | `1` default (fix hands/faces) · `0` off (much faster) |
| `COMFYUI_DETAILER_HANDS` | `1` default · `0` face-only (lighter, faster) |
| `COMFYUI_DETAILER_GUIDE` / `_MAX` | detail crop sizes (`384`/`640`; raise for more detail, risk OOM) |
| `COMFYUI_IPA_WEIGHT` | character-consistency strength (`0.7`) |
| `CM_STAGE_TIMEOUT` | per-stage timeout seconds (`1800`; raise for long detailer batches, e.g. `5400`) |

---

## 4. Monitor, resume, re-run

```bash
bin/creative-minds story status   STORY-00NN      # per-stage state + engines
bin/creative-minds story run      STORY-00NN      # resume from where it stopped
bin/creative-minds story run-stage STORY-00NN generate-images   # re-run one stage
bin/creative-minds validate       STORY-00NN scene-planning     # re-check an output
```

Every stage is **resumable from disk**. Gates: a failed story-quality
(`story-critic`) or scene-continuity (`scene-critic`) verdict triggers a bounded
rewrite loop before the project is marked `needs_human`.

**The pipeline, in order:**
```
context-analyzer → creative-direction → concepts → select-concept →
story-draft → story-critic → finalize → entity-bibles → visual-bible →
scene-planning → scene-critic → image-prompts → package →
generate-images → generate-voice → generate-music → compose-video
```
(`concepts`/`select-concept` are skipped in `--story` mode.)

---

## 5. Outputs — where everything lives

Per project under `projects/STORY-00NN/`:

| Path | What |
|---|---|
| `video/final.mp4` | **the export** — 1080×1920 video, cinematic layer + burned captions |
| `video/captions.json` / `.srt` | word-level caption timings |
| `images/scene-NNN.png` | scene stills |
| `images/refs/CHAR-N.png` | cast character reference(s) for consistency |
| `audio/voice/scene-NNN.wav` | per-scene narration + dialogue |
| `audio/music.wav` · `audio/sfx/*.wav` | score + sound effects |
| `story/final.json` | the approved script (with dialogue) |
| `reports/*-package.json` | the hand-off contracts between forges |
| `project.json` | the pipeline state machine (stages, attempts, engines) |

---

## 6. Real-engine setup details

Real engines live behind each forge's `./vf` launcher / a Python 3.12 venv (and
a ComfyUI install). Missing → that engine's stage fails with a clear message;
the rest is unaffected.

| Engine | Where / setup | First-run download |
|---|---|---|
| comfyui (image) | `~/comfyui` + `venv` (torch/MPS); nodes: ComfyUI_IPAdapter_plus, ComfyUI-Impact-Pack | SDXL ~7 GB; IP-Adapter ~3 GB; yolo detectors ~75 MB |
| ollama (story) | `ollama serve` + `ollama pull qwen2.5:14b` | ~9 GB (14B) |
| kokoro (voice) | `voice-forge/.venv` (`kokoro soundfile`) | ~330 MB |
| musicgen + sfx | `music-forge/.venv` (`mlx-audiocraft`) | ~2 GB music + ~1.5 GB AudioGen |
| whisper (captions) | `video-forge/.venv` (`faster-whisper`) | ~140 MB base |
| remotion (renderer) | `cd video-forge/remotion && npm install` | node_modules |

Checkpoints go in `~/comfyui/models/checkpoints/`; ComfyUI auto-picks the first
alphabetically unless `COMFYUI_CKPT` is set.

---

## 7. Troubleshooting

| Symptom | Fix |
|---|---|
| `capability gap: cannot reach Ollama` | `ollama serve &` |
| `ComfyUI server not reachable` | start ComfyUI (§1) |
| ComfyUI killed mid-run / machine swaps | OOM — keep `COMFYUI_PIXELS=524288`, keep the lighter detailer (`_GUIDE 384/_MAX 640`), set `COMFYUI_DETAILER_HANDS=0`, or close Brave/Chrome/VS Code |
| Image stage times out | detailer is slow; raise `CM_STAGE_TIMEOUT=5400` and `COMFYUI_TIMEOUT=1800` |
| Distorted hands/faces | keep the detailer on, or use `COMFYUI_CKPT=Juggernaut-XL_v9.safetensors` (photoreal, great anatomy, no detailer) |
| Character looks different each scene | IP-Adapter consistency — ensure `images/refs/CHAR-N.png` cast; tune `COMFYUI_IPA_WEIGHT` |
| Reference comes out as a grid/band sheet | fixed — references are cast as "a person in a room" (scene framing), not a studio "portrait" |
| Story stalls → `needs_human` | bump `--story-model qwen2.5:14b` (or higher); it's the critic gate |
| Wrong checkpoint picked | set `COMFYUI_CKPT` explicitly (auto-pick is alphabetical) |
| Captions not burned (⚠ in compose) | ffmpeg lacks text filters — run `video-forge/bootstrap.sh`, or use `--renderer remotion` |
| Remotion: `Can only download http(s)` | assets must stage into `remotion/public/` — the renderer does this automatically |
| A stage keeps failing validation | `bin/creative-minds validate <id> <stage>` shows the schema errors; retries twice, then `needs_human` |

---

## 8. Honest timing (M4 / 24 GB)

A fully-real video is **~1.5–2 hours**, dominated by two stages:

| Stage | Time | Note |
|---|---|---|
| Story (qwen2.5:14b) | ~20–40 min | more rewrite rounds than Claude |
| Images (SDXL + detailer) | ~3–7 min × scenes | detailer re-renders faces + hands |
| Voice / music / SFX | ~3–5 min | first run downloads weights |
| Video (Remotion) | ~2–3 min | — |

Faster: `--story claude` (seconds/stage story), `COMFYUI_DETAILER=0` (skip the
anatomy fix), `COMFYUI_CKPT=Juggernaut-XL_v9.safetensors` (good anatomy without
the detailer), or `--engines mock` (instant dry run).

---

## 9. Command reference

```bash
bin/creative-minds story create [--auto] [--engines <preset>] [--style <slug>]
      [--story m] [--story-model <tag>] [--voice m] [--music m]
      [--image m] [--clip m] [--renderer m] [--captions m] "<brief>"
bin/creative-minds story run <id>                 # run/resume pending stages
bin/creative-minds story run-stage <id> <stage>   # (re)run one stage
bin/creative-minds story status <id>              # pipeline state + engines
bin/creative-minds validate <id> <stage>          # validate a stage's output
bin/creative-minds modules | styles | providers   # discovery
bin/cm-queue submit "<brief>" --count N --engines local   # batch create + enqueue
bin/cm-queue work --workers N | status | reset | clear
```

---

### Security / data note
Everything reads and writes only inside `projects/<id>/` and the forge
directories. Real engines run entirely on-device: a localhost Ollama daemon and
a localhost ComfyUI server; model weights are open-source downloads. Nothing is
uploaded and no services are exposed. With `--story claude`, your brief/story
text is sent to Anthropic for the writing stages only. Outputs are local
MP4/WAV/JSON of your own story content. MusicGen/AudioGen weights are CC-BY-NC
(non-commercial).
