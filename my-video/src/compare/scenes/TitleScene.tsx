import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { c, interFont } from "../compareTheme";

export const TitleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftSp = spring({ frame, fps, config: { damping: 200 } });
  const rightSp = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const leftX = interpolate(leftSp, [0, 1], [-220, 0]);
  const rightX = interpolate(rightSp, [0, 1], [220, 0]);
  const vsSp = spring({ frame: frame - 12, fps, config: { damping: 12, stiffness: 120 } });

  const kickOpacity = interpolate(frame, [0, 0.5 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subOpacity = interpolate(frame, [0.9 * fps, 1.6 * fps], [0, 1], {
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
      }}
    >
      <div
        style={{
          fontSize: 30,
          fontWeight: 600,
          letterSpacing: 8,
          textTransform: "uppercase",
          color: c.muted,
          marginBottom: 44,
          opacity: kickOpacity,
        }}
      >
        Open-source E2E automation · 2026
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 64 }}>
        <div
          style={{
            fontSize: 150,
            fontWeight: 800,
            letterSpacing: -4,
            color: c.cypress,
            translate: `${leftX}px 0px`,
            opacity: leftSp,
          }}
        >
          Cypress
        </div>
        <div style={{ fontSize: 72, fontWeight: 800, color: c.text, scale: `${vsSp}` }}>vs</div>
        <div
          style={{
            fontSize: 150,
            fontWeight: 800,
            letterSpacing: -4,
            color: c.playwright,
            translate: `${rightX}px 0px`,
            opacity: rightSp,
          }}
        >
          Playwright
        </div>
      </div>

      <div style={{ marginTop: 52, fontSize: 40, fontWeight: 400, color: c.muted, opacity: subOpacity }}>
        Architecture, speed, cost &amp; AI — which should you pick?
      </div>
    </AbsoluteFill>
  );
};
