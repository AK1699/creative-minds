# creative-minds — Orchestrator

creative-minds is the parent of the Creative Minds ecosystem: an AI-powered
creative production system. Each capability lives in an independent git
submodule (a "forge"); this repo owns orchestration, contracts, and project
state — never creative implementation. Do not duplicate forge logic here.

## Architecture

```
                        CREATIVE-MINDS
                             │
                    ┌────────┴────────┐
                    │   Orchestrator  │   bin/creative-minds (deterministic Python)
                    └────────┬────────┘
                             │
              Claude Code runtime / local LLM    (story stages pick an engine)
                             │
         ┌───────────────────┼───────────────────┐
         ↓                   ↓                   ↓
    STORY-FORGE         IMAGE-FORGE         VIDEO-FORGE   … voice, music
         │                   │                   │
         └───────────────────┼───────────────────┘
                             ↓
                     projects/<id>/          (shared context = project files)
```

**AI does creative reasoning; code does everything else** — orchestration,
state, validation, schemas, retries, file management. Project files are the
single source of truth; conversational memory never is.

## Layout

- `bin/creative-minds` — orchestrator CLI (dependency-free Python 3)
- `schemas/` — JSON schemas: the authoritative cross-module contracts
- `projects/` — generated project state, one directory per story (gitignored)
- `<forge>/` — submodules; a forge participates by declaring `module.json`
  at its root (see `schemas/module.schema.json`)

## Module contract

The orchestrator discovers modules by scanning submodules for `module.json`.
Each stage declares: a slash command (run headlessly in the module's own
directory with the project path as argument), the project files it reads, the
files it writes, and the schema its primary output must satisfy. Modules only
ever touch `projects/<id>/` paths named in their contract — never another
module's repo. Adding a new forge requires no changes to existing forges.

## Project state

`projects/STORY-NNNN/project.json` is the pipeline state machine
(stage → pending/running/passed/failed, attempts, rewrite rounds). Subdirs:
`context/ story/ scenes/ prompts/ images/ audio/ video/ reports/`.
Every stage is resumable and individually re-runnable from disk state.

## Usage

```bash
bin/creative-minds story create --auto "a 60-second emotional story for Gen-Z"
bin/creative-minds story create --engines real --auto "..."   # kokoro/acestep/wan/remotion/whisper
bin/creative-minds story create --voice kokoro --renderer remotion "..."
bin/creative-minds providers                      # list engines + presets + defaults
bin/creative-minds story status STORY-0001
bin/creative-minds story run STORY-0001          # resume pending stages
bin/creative-minds story run-stage STORY-0001 story-draft   # rerun one stage
bin/creative-minds modules
bin/creative-minds validate STORY-0001 concepts
```

Quality gates: every stage output is schema-validated (bounded retries with
the errors fed back). After `story-critic`, a `fail` verdict triggers a
bounded rewrite loop (max 2 rounds) before the project is marked
`needs_human`. `finalize` is deterministic — the orchestrator promotes the
gate-passed draft to `story/final.json`.

Input modes: the request can be a bare brief (`auto`), a premise (`idea`), or
a full narrative (`story`). The `context-analyzer` stage classifies it and
locks user-provided elements; in `story` mode the orchestrator skips
concepts/select-concept and the draft preserves the user's narrative.

## Job queue (`bin/cm-queue`)

`creative-minds` runs one project; `cm-queue` coordinates many — a persistent,
parallel job runner (SQLite + WAL at `projects/.queue.db`, stdlib). Each job is
one project; workers claim jobs atomically and run them via the proven
`creative-minds story run <id>`, so every gate and retry still applies.
Concurrency is **across** projects on purpose — two stages of the same project
would race on its `project.json`, so a project is always run start-to-finish by
a single worker while independent projects run in parallel. State is durable and
resumable: jobs left `running` by a crashed session are re-queued on restart; a
plain `failed` is retried while attempts remain, but `needs_human` (a real gate
result) is not.

```bash
bin/cm-queue submit "a 30s story about rain" --count 5 --engines local  # create 5 + enqueue
bin/cm-queue enqueue STORY-0007 STORY-0008        # enqueue existing projects
bin/cm-queue work --workers 3                     # drain the queue, 3 at a time
bin/cm-queue status                               # ✓ done / ⚠ needs_human / ✗ failed / · queued
bin/cm-queue reset [STORY-0007 …]                 # re-queue failed/needs_human (or named)
bin/cm-queue clear [--done]
```

## Current phase

Phase 3: full story-forge pipeline — story (gated) → entity bibles → visual
bible (style preset copied into each project at creation: default
`config/visual-style.json`, or one of the 147 presets in `config/styles.json`
via `story create --style <slug>`; browse with `creative-minds styles`) → scene planning with captions and continuity state
→ scene/continuity gate (failed scenes regenerated individually, bounded) →
self-contained image prompts → deterministic package assembly. The package,
`reports/package.json`, is the designed boundary between story-forge and
image-forge: visual bible, per-scene prompts, camera/lighting, embedded bible
references, and regeneration rules are all inlined, so image-forge consumes
this single file and never reads story-forge internal state. Source-of-truth
rule (locked in the package schema): regeneration_rules > structured
continuity references > scene constraints > image_prompt prose > model
defaults — contradictions are logged and corrected deterministically, never
resolved in favour of prose.

image-forge is active as deterministic Python (stage type `exec`, no headless
Claude): package validation → authority check → scene-by-scene generation
behind an ImageProvider abstraction (mock provider only so far) → output +
continuity validation → per-scene regeneration → `images/manifest.json` +
`reports/image-package.json` for voice/music/video-forge.

The full open-source pre-to-post pipeline is wired end to end, every new forge
following image-forge's pattern — deterministic Python `exec` stages, a tool
abstraction with an **offline mock provider** (runs today) plus **real
open-source adapters gated on the engine being installed** (clear capability
gaps, never crashes):

- **voice-forge** (`generate-voice`): image-package captions → one narration
  WAV per scene → `reports/voice-package.json`. Providers: `mock` (stdlib
  silence), `kokoro` (Kokoro-82M), `qwen3` (Qwen3-TTS).
- **music-forge** (`generate-music`): a mood brief derived deterministically
  from the published package's visual bible → one score sized to the full
  runtime → `reports/music-package.json`. Providers: `mock`, `acestep`
  (ACE-Step 1.5).
- **video-forge** (`compose-video`, terminal): three abstractions — ClipProvider
  (`mock` ffmpeg Ken Burns / `wan` ComfyUI+Wan 2.2), captions (`mock` even-split
  / `whisper` word timings → `captions.json` + `captions.srt`), Renderer
  (`ffmpeg` concat+voice-bed+ducked-music+burned-captions / `remotion` the
  verified scaffold in `video-forge/remotion/`, animated word captions). Writes
  `video/final.mp4` + `reports/video-package.json`. ffmpeg is the one hard
  runtime dependency; the ffmpeg renderer burns captions with the best strategy
  available — `subtitles` (libass) → **Pillow PNG overlay** (works on any ffmpeg
  with the `overlay` filter; needs `video-forge/.venv` via `./bootstrap.sh`) →
  `drawtext` (libfreetype) → skip-with-warning. The orchestrator invokes the
  `./vf` launcher, which prefers that venv and falls back to system python. The
  `remotion` renderer stages assets into `remotion/public/` and `staticFile`s
  them (Remotion rejects `file://`).

Pipeline tail: `generate-images → generate-voice → generate-music →
compose-video`. The mock path produces a real, watchable captioned MP4 offline
today; no heavy models are connected yet. visual-forge is dormant (story-forge
owns the visual bible per the spec).

**story-forge is Claude-optional.** Like every other forge, its 13 creative
stages are now `type: exec` behind a provider abstraction — a single generic
adapter (`story-forge/sf` → `sf_engine.py`, stdlib-only) drives them all,
looking each stage's contract up from `module.json`. The `story` engine picks
how the reasoning happens: `claude` (headless `claude -p`, the default —
behaviour unchanged), `ollama` (a fully Claude-free local LLM via a running
`ollama serve`; `--story-model` selects the tag, default `llama3.1`), or `mock`
(offline schema-shaped stubs). The adapter assembles each prompt from the
stage's existing command `.md` + declared input files + `story-forge/CLAUDE.md`
as the creative system prompt, and writes a `{"files": {...}}` envelope that it
splits into the declared outputs. Because exec stages couldn't previously
receive the retry feedback, the orchestrator now also hands validation errors
to exec stages via `CM_STAGE_ERRORS`, so the Ollama engine self-corrects on
retry (verified: an 8B model fixing a schema miss on attempt 2). **Quality
note:** a local 8B concentrates its quality cost in `story-draft` and the
critics — expect more rewrite rounds than Claude; bump the model (e.g.
`--story-model qwen2.5:14b`) for those if gates stall.

**Provider selection.** `config/providers.json` holds the machine default
engine per forge; `story create` freezes the resolved choice into
`project.json` as `providers` + `stage_args` (plain CLI flags the orchestrator
appends to each exec stage, so it stays forge-agnostic). Override per-create
with `--engines <preset>` (`mock`/`local`/`real` — `mock` and `local` are now
fully Claude-free) or individual `--story/--story-model/--voice/--music/
--clip/--renderer/--captions` flags; `creative-minds providers` lists the
available engines. A selected engine that is not installed fails only its stage
at run time with a clear capability-gap message (surfaced via stderr), never the
create. Real engines live in per-forge 3.12 `.venv`s (PyTorch has no 3.15
wheels) reached through each forge's `./vf` launcher; `<forge>/bootstrap.sh`
sets each one up.

**Engine status (verified on Apple Silicon M4 / 24 GB):** kokoro (voice),
whisper (captions), remotion (renderer) all run real — use `--engines local`.
acestep (music) installs and loads but the 3.5B model exceeds 24 GB RAM (MPS
forces float32) and thrashes swap — it needs a CUDA GPU or a larger-RAM box;
wan (clip) needs ComfyUI + Wan 2.2 weights and is impractical on Mac; qwen3 has
no standalone CLI. Those three stay on mock/Ken-Burns here.

## Submodule hygiene

- After committing inside a forge, update the pin here: `git add <forge> && git commit`.
- Fresh clone: `git clone --recurse-submodules <url>`.
