import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { c, interFont, EASE } from "./compareTheme";

// Scene heading, top-left. Keeps its own frame subscription small.
export const SceneTitle: React.FC<{ children: React.ReactNode; delay?: number }> = ({
  children,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const up = interpolate(frame, [delay, delay + 0.6 * fps], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const opacity = interpolate(frame, [delay, delay + 0.6 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        fontFamily: interFont,
        fontSize: 62,
        fontWeight: 800,
        letterSpacing: -2,
        color: c.text,
        translate: `0px ${up}px`,
        opacity,
      }}
    >
      {children}
    </div>
  );
};

// ✓ / ✕ / ~ pill used throughout the feature comparisons.
export const Mark: React.FC<{ type: "yes" | "no" | "partial"; size?: number }> = ({
  type,
  size = 44,
}) => {
  const bg = type === "yes" ? c.good : type === "no" ? c.bad : c.warn;
  const symbol = type === "yes" ? "✓" : type === "no" ? "✕" : "~";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: bg,
        color: c.bg,
        fontWeight: 800,
        fontSize: size * 0.55,
        fontFamily: interFont,
        flexShrink: 0,
      }}
    >
      {symbol}
    </span>
  );
};

// Small labelled chip (brand-coloured) used in diagrams.
export const Chip: React.FC<{ label: string; color: string; sub?: string }> = ({
  label,
  color,
  sub,
}) => (
  <div
    style={{
      fontFamily: interFont,
      backgroundColor: c.surface2,
      border: `2px solid ${color}`,
      borderRadius: 16,
      padding: "18px 26px",
      textAlign: "center",
    }}
  >
    <div style={{ fontSize: 32, fontWeight: 700, color: c.text }}>{label}</div>
    {sub ? <div style={{ fontSize: 22, color: c.muted, marginTop: 4 }}>{sub}</div> : null}
  </div>
);
