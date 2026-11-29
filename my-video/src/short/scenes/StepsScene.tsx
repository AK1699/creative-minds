import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { short, interFont } from "../shortTheme";

const STEPS = [
  { n: "01", title: "Compose", body: "Lay out scenes as React components.", accent: short.indigo },
  { n: "02", title: "Animate", body: "Drive everything from the current frame.", accent: short.mint },
  { n: "03", title: "Render", body: "Export a pixel-perfect MP4.", accent: short.coral },
];

export const StepsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: short.surface,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: interFont,
        padding: 90,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 36, width: "100%", maxWidth: 860 }}>
        {STEPS.map((step, i) => {
          // Cards slide in from the right, staggered.
          const progress = spring({ frame: frame - 10 - i * 10, fps, config: { damping: 200 } });
          const x = interpolate(progress, [0, 1], [720, 0]);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 36,
                backgroundColor: short.bg,
                borderRadius: 28,
                padding: "44px 48px",
                borderLeft: `10px solid ${step.accent}`,
                translate: `${x}px 0px`,
                opacity: progress,
              }}
            >
              <span
                style={{
                  fontSize: 88,
                  fontWeight: 800,
                  color: step.accent,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {step.n}
              </span>
              <div>
                <div style={{ fontSize: 56, fontWeight: 700, color: short.text }}>{step.title}</div>
                <div style={{ fontSize: 34, fontWeight: 400, color: short.muted, marginTop: 6 }}>
                  {step.body}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
