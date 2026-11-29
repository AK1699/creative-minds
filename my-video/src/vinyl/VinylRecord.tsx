import { useCurrentFrame } from "remotion";

type Props = {
  readonly size: number;
  readonly labelColor?: string;
  readonly rpm?: number;
};

// A spinning vinyl record drawn as inline SVG so it renders crisply at any size.
// Keeps useCurrentFrame() local so only the record re-renders each frame.
export const VinylRecord: React.FC<Props> = ({
  size,
  labelColor = "#E24E1B",
  rpm = 24,
}) => {
  const frame = useCurrentFrame();
  const degreesPerFrame = (rpm * 360) / (33.333 * 30); // rpm scaled to a lively spin
  const rotation = frame * degreesPerFrame;

  const grooves = Array.from({ length: 11 }, (_, i) => 236 - i * 15);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      style={{ rotate: `${rotation}deg`, display: "block" }}
    >
      {/* Vinyl disc */}
      <circle cx={256} cy={256} r={248} fill="#141210" />
      <circle cx={256} cy={256} r={248} fill="url(#sheen)" />

      {/* Grooves */}
      {grooves.map((r) => (
        <circle
          key={r}
          cx={256}
          cy={256}
          r={r}
          fill="none"
          stroke="#2b2622"
          strokeWidth={1.4}
        />
      ))}

      {/* Centre label */}
      <circle cx={256} cy={256} r={96} fill={labelColor} />
      <circle
        cx={256}
        cy={256}
        r={96}
        fill="none"
        stroke="rgba(0,0,0,0.25)"
        strokeWidth={3}
      />
      <text
        x={256}
        y={214}
        textAnchor="middle"
        fontFamily="Anton, sans-serif"
        fontSize={34}
        letterSpacing={2}
        fill="#1A1612"
      >
        WAXWORKS
      </text>
      <text
        x={256}
        y={310}
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
        fontSize={18}
        letterSpacing={4}
        fill="#1A1612"
      >
        45 RPM
      </text>

      {/* Spindle hole */}
      <circle cx={256} cy={256} r={9} fill="#F4E9D8" />

      <defs>
        <radialGradient id="sheen" cx="0.35" cy="0.3" r="0.9">
          <stop offset="0%" stopColor="rgba(255,255,255,0.14)" />
          <stop offset="35%" stopColor="rgba(255,255,255,0.03)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>
    </svg>
  );
};
