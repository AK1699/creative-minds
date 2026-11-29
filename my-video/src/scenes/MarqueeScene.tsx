import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { palette, displayFont } from "../theme";
import { VinylRecord } from "../vinyl/VinylRecord";

const ROW_A = "SOUND YOU CAN HOLD · CRATE-DIGGER'S PARADISE · ";
const ROW_B = "LISTENING BOOTH OPEN · BRING YOUR WANT-LIST · ";

const Marquee: React.FC<{
  text: string;
  color: string;
  background: string;
  direction: 1 | -1;
}> = ({ text, color, background, direction }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Shift by half the duplicated content width for a seamless loop.
  const shift = interpolate(frame, [0, 6 * fps], [0, -50 * direction]);
  const repeated = text.repeat(6);

  return (
    <div
      style={{
        backgroundColor: background,
        padding: "22px 0",
        overflow: "hidden",
        width: "100%",
        transform: "rotate(-4deg) scale(1.1)",
      }}
    >
      <div
        style={{
          whiteSpace: "nowrap",
          fontFamily: displayFont,
          fontSize: 92,
          letterSpacing: 2,
          color,
          translate: `${shift}%`,
        }}
      >
        {repeated}
      </div>
    </div>
  );
};

export const MarqueeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const recordScale = interpolate(frame, [0, 1 * fps], [0.6, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const recordOpacity = interpolate(frame, [0, 0.7 * fps], [0, 0.22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: palette.paper, overflow: "hidden" }}>
      {/* Faint spinning record watermark */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          opacity: recordOpacity,
          scale: String(recordScale),
        }}
      >
        <VinylRecord size={1100} labelColor={palette.teal} rpm={16} />
      </AbsoluteFill>

      <AbsoluteFill style={{ justifyContent: "center", gap: 40 }}>
        <Marquee text={ROW_A} color={palette.paper} background={palette.ink} direction={1} />
        <Marquee text={ROW_B} color={palette.ink} background={palette.mustard} direction={-1} />
        <Marquee text={ROW_A} color={palette.paper} background={palette.orange} direction={1} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
