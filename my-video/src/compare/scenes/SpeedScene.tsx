import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { c, interFont, EASE } from "../compareTheme";
import { SceneTitle } from "../ui";

const Lane: React.FC<{ progress: number; color: string; label: string }> = ({
  progress,
  color,
  label,
}) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
    <div style={{ width: 150, fontSize: 22, color: c.muted, fontFamily: interFont }}>{label}</div>
    <div style={{ flex: 1, height: 26, backgroundColor: c.surface2, borderRadius: 13, overflow: "hidden" }}>
      <div style={{ width: `${progress * 100}%`, height: "100%", backgroundColor: color, borderRadius: 13 }} />
    </div>
  </div>
);

export const SpeedScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const start = 0.8 * fps;
  // Cypress: one lane crawling across the whole width.
  const cypressRun = interpolate(frame, [start, start + 7 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Playwright: four lanes finishing in roughly a quarter of the time.
  const playwrightRun = interpolate(frame, [start, start + 1.9 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Bottom CI-time bars.
  const barProgress = interpolate(frame, [3.5 * fps, 4.5 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: c.bg, fontFamily: interFont, padding: 90 }}>
      <SceneTitle>Speed comes from free parallelism</SceneTitle>

      <div style={{ flex: 1, display: "flex", gap: 44, marginTop: 44 }}>
        <div style={{ flex: 1, backgroundColor: c.surface, borderRadius: 28, padding: 44 }}>
          <div style={{ fontSize: 38, fontWeight: 800, color: c.cypress }}>Cypress</div>
          <div style={{ fontSize: 24, color: c.muted, marginTop: 6, marginBottom: 44 }}>
            1 process · specs run serially
          </div>
          <Lane progress={cypressRun} color={c.cypress} label="Worker 1" />
          <div style={{ fontSize: 22, color: c.warn, marginTop: 40 }}>
            Parallel orchestration → Cypress Cloud (paid) or DIY plugins
          </div>
        </div>

        <div style={{ flex: 1, backgroundColor: c.surface, borderRadius: 28, padding: 44 }}>
          <div style={{ fontSize: 38, fontWeight: 800, color: c.playwright }}>Playwright</div>
          <div style={{ fontSize: 24, color: c.muted, marginTop: 6, marginBottom: 44 }}>
            N workers in parallel · shard across machines
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Lane progress={playwrightRun} color={c.playwright} label="Worker 1" />
            <Lane progress={playwrightRun} color={c.playwright} label="Worker 2" />
            <Lane progress={playwrightRun} color={c.playwright} label="Worker 3" />
            <Lane progress={playwrightRun} color={c.playwright} label="Worker 4" />
          </div>
          <div style={{ fontSize: 22, color: c.good, marginTop: 24 }}>
            Workers + --shard: built in &amp; free
          </div>
        </div>
      </div>

      {/* Illustrative CI wall-clock */}
      <div style={{ marginTop: 36 }}>
        <div style={{ fontSize: 22, color: c.faint, marginBottom: 14 }}>
          CI wall-clock, same suite (illustrative — varies by suite size &amp; cores)
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 12 }}>
          <div style={{ width: 140, fontSize: 24, color: c.cypress }}>Cypress</div>
          <div style={{ height: 28, width: `${barProgress * 72}%`, backgroundColor: c.cypress, borderRadius: 14 }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 140, fontSize: 24, color: c.playwright }}>Playwright</div>
          <div style={{ height: 28, width: `${barProgress * 26}%`, backgroundColor: c.playwright, borderRadius: 14 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
