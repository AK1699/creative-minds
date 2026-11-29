import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { c, interFont, EASE } from "../compareTheme";

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sp = spring({ frame: frame - 4, fps, config: { damping: 200 } });
  const titleUp = interpolate(sp, [0, 1], [80, 0]);

  const subOpacity = interpolate(frame, [1 * fps, 1.7 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subUp = interpolate(frame, [1 * fps, 1.7 * fps], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const noteOpacity = interpolate(frame, [1.6 * fps, 2.3 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: c.bg,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: interFont,
        textAlign: "center",
        padding: 100,
      }}
    >
      <div
        style={{
          fontSize: 66,
          fontWeight: 800,
          lineHeight: 1.1,
          letterSpacing: -2,
          color: c.text,
          opacity: sp,
          translate: `0px ${titleUp}px`,
        }}
      >
        2026 default: <span style={{ color: c.playwright }}>Playwright</span> for new,
        <br />
        cross-browser projects.
      </div>
      <div
        style={{
          marginTop: 36,
          fontSize: 36,
          fontWeight: 400,
          color: c.muted,
          opacity: subOpacity,
          translate: `0px ${subUp}px`,
        }}
      >
        <span style={{ color: c.cypress }}>Cypress</span> still shines for JS/TS developer experience.
      </div>
      <div style={{ marginTop: 70, fontSize: 24, color: c.faint, opacity: noteOpacity }}>
        Sources: playwright.dev · docs.cypress.io · cypress.io/ai · State of JS 2025 — verify before quoting.
      </div>
    </AbsoluteFill>
  );
};
