// Single source of truth for the short's timeline.
// TransitionSeries overlaps each transition across its two neighbouring
// sequences, so the final length is sum(sequences) - sum(transitions).

export const FPS = 30;
export const SCENE_FRAMES = 465; // 15.5s per scene
export const TRANSITION_FRAMES = 18; // 0.6s crossfade/slide
export const SCENE_COUNT = 8;

export const TOTAL_FRAMES =
  SCENE_COUNT * SCENE_FRAMES - (SCENE_COUNT - 1) * TRANSITION_FRAMES; // 3594 ≈ 119.8s
