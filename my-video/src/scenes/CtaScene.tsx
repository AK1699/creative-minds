import { AbsoluteFill, interpolate, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { palette, displayFont, bodyFont } from "../theme";
import { VinylRecord } from "../vinyl/VinylRecord";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

const Line: React.FC<{
  children: React.ReactNode;
  delay: number;
  style: React.CSSProperties;
}> = ({ children, delay, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const up = interpolate(frame, [delay, delay + 0.7 * fps], [50, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const opacity = interpolate(frame, [delay, delay + 0.5 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <div style={{ ...style, translate: `0px ${up}px`, opacity }}>{children}</div>;
};

export const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const recordScale = interpolate(frame, [0, 0.9 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.orange,
        justifyContent: "center",
        alignItems: "center",
        padding: 100,
      }}
    >
      <div style={{ scale: String(recordScale), marginBottom: 40 }}>
        <VinylRecord size={360} labelColor={palette.paper} rpm={40} />
      </div>

      <Line
        delay={0.5 * fps}
        style={{
          fontFamily: displayFont,
          fontSize: 150,
          lineHeight: 0.92,
          color: palette.paper,
          textAlign: "center",
        }}
      >
        COME DIG
        <br />
        THE CRATES
      </Line>

      <Line
        delay={1 * fps}
        style={{
          marginTop: 44,
          fontFamily: bodyFont,
          fontSize: 56,
          letterSpacing: 6,
          color: palette.ink,
          textAlign: "center",
        }}
      >
        42 VINYL LANE · CAMDEN
      </Line>

      <Line
        delay={1.3 * fps}
        style={{
          marginTop: 14,
          fontFamily: bodyFont,
          fontSize: 44,
          letterSpacing: 8,
          color: "rgba(26,22,18,0.72)",
          textAlign: "center",
        }}
      >
        OPEN 7 DAYS · 10–7 · @WAXWORKS
      </Line>
    </AbsoluteFill>
  );
};
