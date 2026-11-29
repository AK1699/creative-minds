import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { short, interFont, EASE } from "../shortTheme";

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleProgress = spring({ frame: frame - 5, fps, config: { damping: 200 } });
  const titleY = interpolate(titleProgress, [0, 1], [120, 0]);

  const ctaUp = interpolate(frame, [1 * fps, 1.7 * fps], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const ctaOpacity = interpolate(frame, [1 * fps, 1.7 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle breathing on the CTA pill.
  const pulse = 1 + Math.sin(frame / 18) * 0.03;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: short.indigo,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: interFont,
        textAlign: "center",
        padding: 80,
      }}
    >
      <div
        style={{
          fontSize: 142,
          fontWeight: 800,
          lineHeight: 0.98,
          letterSpacing: -4,
          color: short.bg,
          translate: `0px ${titleY}px`,
          opacity: titleProgress,
        }}
      >
        Make something
        <br />
        that moves.
      </div>
      <div
        style={{
          marginTop: 60,
          backgroundColor: short.bg,
          color: short.text,
          fontSize: 40,
          fontWeight: 600,
          padding: "26px 56px",
          borderRadius: 999,
          translate: `0px ${ctaUp}px`,
          opacity: ctaOpacity,
          scale: `${pulse}`,
        }}
      >
        npx remotion studio
      </div>
    </AbsoluteFill>
  );
};
