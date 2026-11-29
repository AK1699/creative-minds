import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { c, interFont } from "../compareTheme";

const CheckItem: React.FC<{ delay: number; color: string; text: string }> = ({ delay, color, text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  const x = interpolate(sp, [0, 1], [26, 0]);
  return (
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start", opacity: sp, translate: `${x}px 0px` }}>
      <span style={{ color, fontSize: 30, fontWeight: 800, lineHeight: 1.3 }}>✓</span>
      <span style={{ fontSize: 30, color: c.text, lineHeight: 1.3 }}>{text}</span>
    </div>
  );
};

const Column: React.FC<{
  heading: string;
  color: string;
  baseDelay: number;
  items: string[];
}> = ({ heading, color, baseDelay, items }) => (
  <div style={{ flex: 1, backgroundColor: c.surface, borderRadius: 28, padding: 48, borderTop: `8px solid ${color}` }}>
    <div style={{ fontSize: 40, fontWeight: 800, color, marginBottom: 34 }}>{heading}</div>
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {items.map((t, i) => (
        <CheckItem key={i} delay={baseDelay + i * 7} color={color} text={t} />
      ))}
    </div>
  </div>
);

export const VerdictScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headSp = spring({ frame, fps, config: { damping: 200 } });
  const headUp = interpolate(headSp, [0, 1], [30, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: c.bg, fontFamily: interFont, padding: 90 }}>
      <div
        style={{
          fontSize: 60,
          fontWeight: 800,
          letterSpacing: -2,
          color: c.text,
          opacity: headSp,
          translate: `0px ${headUp}px`,
        }}
      >
        So… which is better? <span style={{ color: c.muted, fontWeight: 600 }}>It depends.</span>
      </div>

      <div style={{ flex: 1, display: "flex", gap: 44, marginTop: 44 }}>
        <Column
          heading="Pick Playwright if…"
          color={c.playwright}
          baseDelay={16}
          items={[
            "You need real Safari / WebKit coverage",
            "Your team uses Python, Java or .NET",
            "Tests span multiple tabs & origins",
            "You want free parallel CI at scale",
            "You want open, free AI agents",
          ]}
        />
        <Column
          heading="Pick Cypress if…"
          color={c.cypress}
          baseDelay={22}
          items={[
            "You're all-in on JavaScript / TypeScript",
            "You love the interactive runner & DX",
            "Component testing is a priority",
            "Chromium-family coverage is enough",
            "You're happy to pay Cloud for scale",
          ]}
        />
      </div>
    </AbsoluteFill>
  );
};
