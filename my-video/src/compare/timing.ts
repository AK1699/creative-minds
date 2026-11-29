// Timeline for the Cypress vs Playwright comparison (landscape 1920×1080).
// Per-scene durations in seconds; the parent maps these 1:1 onto components.

export const FPS = 30;
export const TRANSITION_FRAMES = 15; // 0.5s crossfades

// title, architecture, speed, pricing, matrix, ai, verdict, outro
export const SCENE_SECONDS = [6, 16, 13, 13, 15, 14, 11, 7];

export const SCENE_FRAMES = SCENE_SECONDS.map((s) => Math.round(s * FPS));

export const TOTAL_FRAMES =
  SCENE_FRAMES.reduce((a, b) => a + b, 0) - (SCENE_FRAMES.length - 1) * TRANSITION_FRAMES;
