import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { short, interFont, EASE } from "../shortTheme";

const CHART_HEIGHT = 620;
const BARS = [
  { label: "Mon", value: 0.5, accent: short.indigo },
  { label: "Tue", value: 0.72, accent: short.mint },
  { label: "Wed", value: 0.4, accent: short.coral },
  { label: "Thu", value: 0.95, accent: short.amber },
  { label: "Fri", value: 0.65, accent: short.indigo },
];

export const BarsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleUp = interpolate(frame, [0, 0.7 * fps], [40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const titleOpacity = interpolate(frame, [0, 0.7 * fps], [0, 1], {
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
        padding: 90,
      }}
    >
      <div style={{ width: "100%", maxWidth: 860 }}>
        <div
          style={{
            fontSize: 66,
            fontWeight: 800,
            color: short.text,
            marginBottom: 60,
            translate: `0px ${titleUp}px`,
            opacity: titleOpacity,
          }}
        >
          Built for scale
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", gap: 28, height: CHART_HEIGHT }}>
          {BARS.map((bar, i) => {
            // Bars grow from the baseline, staggered left to right.
            const progress = spring({ frame: frame - 15 - i * 8, fps, config: { damping: 200 } });
            const height = interpolate(progress, [0, 1], [0, bar.value * CHART_HEIGHT]);
            return (
              <div
                key={i}
                style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}
              >
                <div
                  style={{
                    width: "100%",
                    height,
                    backgroundColor: bar.accent,
                    borderRadius: "16px 16px 0 0",
                  }}
                />
                <span style={{ fontSize: 30, color: short.muted }}>{bar.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
