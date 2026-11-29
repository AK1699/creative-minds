import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { short, interFont } from "../shortTheme";

const WORDS = ["Design", "that", "moves", "tells", "a", "better", "story."];

export const KineticScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: short.surface,
        justifyContent: "center",
        alignItems: "flex-start",
        fontFamily: interFont,
        padding: 90,
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0 26px", maxWidth: 900 }}>
        {WORDS.map((word, i) => {
          // Each word springs up in turn.
          const progress = spring({ frame: frame - i * 5, fps, config: { damping: 200 } });
          const y = interpolate(progress, [0, 1], [90, 0]);
          const accent = word === "moves";
          return (
            <span
              key={i}
              style={{
                fontSize: 112,
                fontWeight: 800,
                lineHeight: 1.08,
                letterSpacing: -2,
                color: accent ? short.mint : short.text,
                translate: `0px ${y}px`,
                opacity: progress,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
