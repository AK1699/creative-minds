import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { c, interFont, EASE } from "../compareTheme";
import { SceneTitle } from "../ui";

const Bullet: React.FC<{ delay: number; color: string; title: string; body: string }> = ({
  delay,
  color,
  title,
  body,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  const x = interpolate(sp, [0, 1], [30, 0]);
  return (
    <div style={{ display: "flex", gap: 18, opacity: sp, translate: `${x}px 0px` }}>
      <div style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: color, marginTop: 12, flexShrink: 0 }} />
      <div>
        <div style={{ fontSize: 30, fontWeight: 700, color: c.text }}>{title}</div>
        <div style={{ fontSize: 23, color: c.muted, marginTop: 2 }}>{body}</div>
      </div>
    </div>
  );
};

const Column: React.FC<{
  title: string;
  color: string;
  tag: string;
  tagColor: string;
  baseDelay: number;
  bullets: { title: string; body: string }[];
}> = ({ title, color, tag, tagColor, baseDelay, bullets }) => (
  <div style={{ flex: 1, backgroundColor: c.surface, borderRadius: 28, padding: 44 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 32 }}>
      <div style={{ fontSize: 42, fontWeight: 800, color }}>{title}</div>
      <span
        style={{
          backgroundColor: tagColor,
          color: c.bg,
          fontSize: 20,
          fontWeight: 800,
          padding: "6px 16px",
          borderRadius: 999,
        }}
      >
        {tag}
      </span>
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
      {bullets.map((b, i) => (
        <Bullet key={i} delay={baseDelay + i * 7} color={color} title={b.title} body={b.body} />
      ))}
    </div>
  </div>
);

export const AIScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const takeawayOpacity = interpolate(frame, [4 * fps, 4.8 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const takeawayUp = interpolate(frame, [4 * fps, 4.8 * fps], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: c.bg, fontFamily: interFont, padding: 90 }}>
      <SceneTitle>AI-native: both ship it, differently</SceneTitle>

      <div style={{ flex: 1, display: "flex", gap: 44, marginTop: 40 }}>
        <Column
          title="Cypress"
          color={c.cypress}
          tag="MOSTLY VIA CLOUD"
          tagColor={c.warn}
          baseDelay={30}
          bullets={[
            { title: "cy.prompt", body: "write self-healing tests in plain English (GA)" },
            { title: "cypress tap + AI Skills", body: "agent authoring in Cursor / Claude / Copilot" },
            { title: "Cloud MCP", body: "AI flake diagnosis, coverage & a11y fixes" },
            { title: "The catch", body: "most AI power lives in paid Cypress Cloud" },
          ]}
        />
        <Column
          title="Playwright"
          color={c.playwright}
          tag="FREE & IN-FRAMEWORK"
          tagColor={c.good}
          baseDelay={34}
          bullets={[
            { title: "Playwright MCP (~40k★)", body: "LLMs drive the browser via the a11y tree" },
            { title: "Test Agents (v1.56)", body: "Planner → Generator → Healer (self-heals)" },
            { title: "Editor hooks", body: "VS Code, Claude Code, Codex, OpenCode" },
            { title: "The upside", body: "open-source, no cloud account needed" },
          ]}
        />
      </div>

      <div
        style={{
          marginTop: 32,
          fontSize: 28,
          fontWeight: 600,
          color: c.text,
          textAlign: "center",
          opacity: takeawayOpacity,
          translate: `0px ${takeawayUp}px`,
        }}
      >
        Playwright leads on open, framework-native agents + the standard browser-driving MCP.
        {"  "}Cypress leads on AI cloud debugging — if you pay.
      </div>
    </AbsoluteFill>
  );
};
