import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { short, interFont } from "../shortTheme";

const ORBIT_RADIUS = 220;

export const ShapesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Continuous, frame-driven motion — no easing, just steady rotation.
  const spin = (frame / fps) * 60; // 60° per second
  const pulse = 1 + Math.sin(frame / 15) * 0.08;
  const orbit = (frame * 3 * Math.PI) / 180; // radians
  const orbitX = Math.cos(orbit) * ORBIT_RADIUS;
  const orbitY = Math.sin(orbit) * ORBIT_RADIUS;

  const labelOpacity = interpolate(frame, [0.3 * fps, 1 * fps], [0, 1], {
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
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        {/* Pulsing ring */}
        <div
          style={{
            position: "absolute",
            width: 520,
            height: 520,
            borderRadius: "50%",
            border: `6px solid ${short.indigo}`,
            opacity: 0.5,
            scale: `${pulse}`,
          }}
        />
        {/* Rotating rounded square */}
        <div
          style={{
            position: "absolute",
            width: 320,
            height: 320,
            borderRadius: 48,
            backgroundColor: short.mint,
            rotate: `${spin}deg`,
          }}
        />
        {/* Orbiting dot */}
        <div
          style={{
            position: "absolute",
            width: 70,
            height: 70,
            borderRadius: "50%",
            backgroundColor: short.coral,
            translate: `${orbitX}px ${orbitY}px`,
          }}
        />
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          bottom: 220,
          fontSize: 48,
          fontWeight: 600,
          color: short.text,
          opacity: labelOpacity,
        }}
      >
        Pure, frame-driven motion
      </div>
    </AbsoluteFill>
  );
};
