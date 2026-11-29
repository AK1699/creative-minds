import { AbsoluteFill, interpolate, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { palette, interFont } from "../theme";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Kicker label wipes up first.
  const kickerUp = interpolate(frame, [0, 0.6 * fps], [40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const kickerOpacity = interpolate(frame, [0, 0.6 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Accent rule grows horizontally beneath the kicker.
  const ruleScale = interpolate(frame, [0.3 * fps, 1.1 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  // Title rises into place behind an overflow mask.
  const titleUp = interpolate(frame, [0.5 * fps, 1.4 * fps], [160, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const titleOpacity = interpolate(frame, [0.5 * fps, 1.1 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtitle settles in last.
  const subUp = interpolate(frame, [1.1 * fps, 1.8 * fps], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const subOpacity = interpolate(frame, [1.1 * fps, 1.7 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.ink,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: interFont,
      }}
    >
      <div style={{ width: 820, maxWidth: "88%" }}>
        {/* Kicker */}
        <div
          style={{
            fontSize: 34,
            fontWeight: 600,
            letterSpacing: 10,
            textTransform: "uppercase",
            color: palette.mustard,
            translate: `0px ${kickerUp}px`,
            opacity: kickerOpacity,
          }}
        >
          Now Playing
        </div>

        {/* Accent rule */}
        <div
          style={{
            marginTop: 28,
            height: 6,
            width: "100%",
            borderRadius: 3,
            backgroundColor: palette.orange,
            transformOrigin: "left center",
            scale: `${ruleScale} 1`,
          }}
        />

        {/* Title, masked so it rises out of nothing */}
        <div style={{ marginTop: 40, overflow: "hidden" }}>
          <div
            style={{
              fontSize: 148,
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: -4,
              color: palette.paper,
              translate: `0px ${titleUp}px`,
              opacity: titleOpacity,
            }}
          >
            Side A
          </div>
        </div>

        {/* Subtitle */}
        <div
          style={{
            marginTop: 36,
            fontSize: 42,
            fontWeight: 400,
            lineHeight: 1.35,
            letterSpacing: 0,
            color: "rgba(244,233,216,0.72)",
            translate: `0px ${subUp}px`,
            opacity: subOpacity,
          }}
        >
          A clean, modern animated title card set in Inter.
        </div>
      </div>
    </AbsoluteFill>
  );
};
