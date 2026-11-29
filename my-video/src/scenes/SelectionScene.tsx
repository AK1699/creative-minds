import { AbsoluteFill, interpolate, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { palette, displayFont, bodyFont } from "../theme";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

const CHIPS = [
  { label: "JAZZ", color: palette.orange },
  { label: "SOUL", color: palette.teal },
  { label: "FUNK", color: palette.mustard },
  { label: "PUNK", color: palette.ink },
  { label: "DISCO", color: palette.teal },
  { label: "HIP-HOP", color: palette.orange },
];

const Chip: React.FC<{ label: string; color: string; index: number }> = ({
  label,
  color,
  index,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = 0.9 * fps + index * 4;

  const scale = interpolate(frame, [start, start + 0.45 * fps], [0.4, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  const opacity = interpolate(frame, [start, start + 0.3 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        fontFamily: bodyFont,
        fontSize: 56,
        letterSpacing: 4,
        color: palette.paper,
        backgroundColor: color,
        padding: "14px 44px",
        borderRadius: 999,
        scale: String(scale),
        opacity,
        boxShadow: "0 12px 24px rgba(26,22,18,0.22)",
      }}
    >
      {label}
    </div>
  );
};

export const SelectionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headUp = interpolate(frame, [0, 0.8 * fps], [80, 0], {
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const headOpacity = interpolate(frame, [0, 0.6 * fps], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.ink,
        justifyContent: "center",
        alignItems: "center",
        padding: 100,
      }}
    >
      <div
        style={{
          translate: `0px ${headUp}px`,
          opacity: headOpacity,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: displayFont,
            fontSize: 110,
            lineHeight: 0.95,
            color: palette.paper,
          }}
        >
          THOUSANDS
        </div>
        <div
          style={{
            fontFamily: displayFont,
            fontSize: 110,
            lineHeight: 0.95,
            color: palette.mustard,
          }}
        >
          OF RECORDS
        </div>
        <div
          style={{
            marginTop: 20,
            fontFamily: bodyFont,
            fontSize: 48,
            letterSpacing: 10,
            color: "rgba(244,233,216,0.7)",
          }}
        >
          NEW &amp; USED · RARE PRESSINGS
        </div>
      </div>

      <div
        style={{
          marginTop: 80,
          display: "flex",
          flexWrap: "wrap",
          gap: 26,
          justifyContent: "center",
          maxWidth: 820,
        }}
      >
        {CHIPS.map((chip, i) => (
          <Chip key={chip.label} label={chip.label} color={chip.color} index={i} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
