import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { short, interFont, EASE } from "../shortTheme";

export const QuoteScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Quotation mark pops in with a little overshoot.
  const markScale = spring({ frame, fps, config: { damping: 12, stiffness: 120 } });

  const quoteUp = interpolate(frame, [0.4 * fps, 1.4 * fps], [50, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const quoteOpacity = interpolate(frame, [0.4 * fps, 1.4 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const byOpacity = interpolate(frame, [1.3 * fps, 2 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: short.surface,
        justifyContent: "center",
        alignItems: "flex-start",
        fontFamily: interFont,
        padding: 100,
      }}
    >
      <div style={{ maxWidth: 880 }}>
        <div
          style={{
            fontSize: 300,
            lineHeight: 0.6,
            fontWeight: 800,
            color: short.coral,
            transformOrigin: "left top",
            scale: `${markScale}`,
          }}
        >
          &ldquo;
        </div>
        <div
          style={{
            marginTop: 20,
            fontSize: 78,
            fontWeight: 700,
            lineHeight: 1.18,
            color: short.text,
            translate: `0px ${quoteUp}px`,
            opacity: quoteOpacity,
          }}
        >
          If you can describe it with numbers, you can animate it.
        </div>
        <div
          style={{
            marginTop: 48,
            fontSize: 38,
            fontWeight: 500,
            color: short.mint,
            opacity: byOpacity,
          }}
        >
          — the whole idea behind Remotion
        </div>
      </div>
    </AbsoluteFill>
  );
};
