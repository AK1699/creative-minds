import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { short, interFont, EASE } from "../shortTheme";

export const TitleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const kickerUp = interpolate(frame, [0, 0.6 * fps], [40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const kickerOpacity = interpolate(frame, [0, 0.6 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ruleScale = interpolate(frame, [0.3 * fps, 1.2 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const titleUp = interpolate(frame, [0.5 * fps, 1.5 * fps], [180, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const titleOpacity = interpolate(frame, [0.5 * fps, 1.2 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subUp = interpolate(frame, [1.2 * fps, 2 * fps], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const subOpacity = interpolate(frame, [1.2 * fps, 1.9 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Gentle idle float so the hold never feels frozen.
  const drift = Math.sin(frame / 40) * 6;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: short.bg,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: interFont,
      }}
    >
      <div style={{ width: 820, maxWidth: "88%", translate: `0px ${drift}px` }}>
        <div
          style={{
            fontSize: 34,
            fontWeight: 600,
            letterSpacing: 10,
            textTransform: "uppercase",
            color: short.indigo,
            translate: `0px ${kickerUp}px`,
            opacity: kickerOpacity,
          }}
        >
          A Remotion Demo
        </div>

        <div
          style={{
            marginTop: 28,
            height: 6,
            width: "100%",
            borderRadius: 3,
            backgroundColor: short.indigo,
            transformOrigin: "left center",
            scale: `${ruleScale} 1`,
          }}
        />

        <div style={{ marginTop: 44, overflow: "hidden" }}>
          <div
            style={{
              fontSize: 172,
              fontWeight: 800,
              lineHeight: 0.96,
              letterSpacing: -5,
              color: short.text,
              translate: `0px ${titleUp}px`,
              opacity: titleOpacity,
            }}
          >
            Motion
            <br />
            Reel
          </div>
        </div>

        <div
          style={{
            marginTop: 40,
            fontSize: 40,
            fontWeight: 400,
            lineHeight: 1.35,
            color: short.muted,
            translate: `0px ${subUp}px`,
            opacity: subOpacity,
          }}
        >
          Two minutes of code-driven animation. Edit every word, colour and beat.
        </div>
      </div>
    </AbsoluteFill>
  );
};
