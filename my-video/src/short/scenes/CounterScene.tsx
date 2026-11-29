import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { short, interFont, EASE } from "../shortTheme";

export const CounterScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Count 0 → 100 on a spring so it eases to a stop.
  const progress = spring({
    frame: frame - 10,
    fps,
    config: { damping: 200 },
    durationInFrames: 60,
  });
  const value = Math.round(interpolate(progress, [0, 1], [0, 100]));

  const labelUp = interpolate(frame, [1.5 * fps, 2.2 * fps], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const labelOpacity = interpolate(frame, [1.5 * fps, 2.2 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: short.bg,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: interFont,
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", color: short.amber }}>
        <span
          style={{
            fontSize: 360,
            fontWeight: 800,
            letterSpacing: -12,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {value}
        </span>
        <span style={{ fontSize: 170, fontWeight: 800 }}>%</span>
      </div>
      <div
        style={{
          marginTop: 4,
          fontSize: 48,
          fontWeight: 500,
          color: short.text,
          translate: `0px ${labelUp}px`,
          opacity: labelOpacity,
        }}
      >
        code-driven. zero timelines.
      </div>
    </AbsoluteFill>
  );
};
