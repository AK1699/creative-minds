import { AbsoluteFill, interpolate, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { VinylRecord } from "../vinyl/VinylRecord";
import { palette, displayFont, bodyFont } from "../theme";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const recordY = interpolate(frame, [0, 1.1 * fps], [700, 0], {
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const recordOpacity = interpolate(frame, [0, 0.6 * fps], [0, 1], {
    extrapolateRight: "clamp",
  });

  const titleUp = interpolate(frame, [0.5 * fps, 1.4 * fps], [120, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const titleOpacity = interpolate(frame, [0.5 * fps, 1.1 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const subUp = interpolate(frame, [1 * fps, 1.7 * fps], [40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const subOpacity = interpolate(frame, [1 * fps, 1.6 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: palette.paper, overflow: "hidden" }}>
      {/* Spinning record behind the title */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          translate: `0px ${recordY - 140}px`,
          opacity: recordOpacity,
        }}
      >
        <div
          style={{
            filter: "drop-shadow(0 40px 60px rgba(26,22,18,0.35))",
          }}
        >
          <VinylRecord size={760} labelColor={palette.orange} />
        </div>
      </AbsoluteFill>

      {/* Title block */}
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          paddingBottom: 300,
        }}
      >
        <div
          style={{
            fontFamily: displayFont,
            fontSize: 220,
            lineHeight: 0.9,
            letterSpacing: 2,
            color: palette.ink,
            translate: `0px ${titleUp}px`,
            opacity: titleOpacity,
            textShadow: "0 6px 0 rgba(226,78,27,0.18)",
          }}
        >
          WAXWORKS
        </div>
        <div
          style={{
            marginTop: 24,
            fontFamily: bodyFont,
            fontSize: 48,
            letterSpacing: 14,
            color: palette.orange,
            translate: `0px ${subUp}px`,
            opacity: subOpacity,
          }}
        >
          · VINYL · SINCE 1978 ·
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
