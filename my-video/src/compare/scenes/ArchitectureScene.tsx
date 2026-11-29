import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { c, interFont, EASE } from "../compareTheme";
import { SceneTitle } from "../ui";

const Box: React.FC<{ label: string; sub?: string; color: string; style?: React.CSSProperties }> = ({
  label,
  sub,
  color,
  style,
}) => (
  <div
    style={{
      backgroundColor: c.surface2,
      border: `2px solid ${color}`,
      borderRadius: 18,
      padding: "22px 20px",
      textAlign: "center",
      fontFamily: interFont,
      ...style,
    }}
  >
    <div style={{ fontSize: 30, fontWeight: 700, color: c.text }}>{label}</div>
    {sub ? <div style={{ fontSize: 20, color: c.muted, marginTop: 4 }}>{sub}</div> : null}
  </div>
);

const Panel: React.FC<{
  progress: number;
  fromLeft: boolean;
  title: string;
  color: string;
  caption: string;
  children: React.ReactNode;
}> = ({ progress, fromLeft, title, color, caption, children }) => {
  const x = interpolate(progress, [0, 1], [fromLeft ? -120 : 120, 0]);
  return (
    <div
      style={{
        flex: 1,
        backgroundColor: c.surface,
        borderRadius: 28,
        padding: 44,
        translate: `${x}px 0px`,
        opacity: progress,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ fontSize: 44, fontWeight: 800, color, marginBottom: 32 }}>{title}</div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {children}
      </div>
      <div style={{ fontSize: 26, lineHeight: 1.4, color: c.muted, marginTop: 32 }}>{caption}</div>
    </div>
  );
};

export const ArchitectureScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftSp = spring({ frame: frame - 10, fps, config: { damping: 200 } });
  const rightSp = spring({ frame: frame - 20, fps, config: { damping: 200 } });

  // Cypress: pulsing ring signalling "shared run-loop".
  const pulse = 1 + Math.sin(frame / 14) * 0.03;

  // Playwright: packet travelling driver → browser over the protocol.
  const period = 0.9 * fps;
  const packet = ((frame % period) + period) % period / period;

  const takeawayOpacity = interpolate(frame, [1.6 * fps, 2.4 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const takeawayUp = interpolate(frame, [1.6 * fps, 2.4 * fps], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: c.bg, fontFamily: interFont, padding: 90 }}>
      <SceneTitle>Architecture decides everything else</SceneTitle>

      <div style={{ flex: 1, display: "flex", gap: 44, marginTop: 44 }}>
        {/* Cypress — runs inside the browser */}
        <Panel
          progress={leftSp}
          fromLeft
          title="Cypress"
          color={c.cypress}
          caption="Runs inside the browser, in your app's run-loop → one browser at a time, JS/TS only, parallelism is hard."
        >
          <div style={{ position: "relative", padding: 30 }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                border: `3px dashed ${c.cypress}`,
                borderRadius: 28,
                scale: `${pulse}`,
                opacity: 0.6,
              }}
            />
            <div
              style={{
                border: `2px solid ${c.line}`,
                borderRadius: 20,
                padding: 26,
                display: "flex",
                flexDirection: "column",
                gap: 18,
              }}
            >
              <div style={{ fontSize: 22, color: c.faint, textAlign: "center" }}>Browser</div>
              <Box label="Test runner" color={c.cypress} />
              <Box label="Your app" color={c.line} />
            </div>
          </div>
        </Panel>

        {/* Playwright — drives the browser out-of-process */}
        <Panel
          progress={rightSp}
          fromLeft={false}
          title="Playwright"
          color={c.playwright}
          caption="Drives the browser out-of-process over CDP → any browser, any language, free parallel workers."
        >
          <div style={{ display: "flex", alignItems: "center", width: "100%" }}>
            <Box label="Node.js" sub="driver" color={c.playwright} style={{ width: 180 }} />
            <div style={{ position: "relative", flex: 1, height: 4, backgroundColor: c.line, margin: "0 14px" }}>
              <div
                style={{
                  position: "absolute",
                  top: -22,
                  width: "100%",
                  textAlign: "center",
                  fontSize: 18,
                  color: c.faint,
                }}
              >
                CDP / WebSocket
              </div>
              <div
                style={{
                  position: "absolute",
                  top: -7,
                  left: `${packet * 100}%`,
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  backgroundColor: c.playwright,
                  translate: "-50% 0px",
                }}
              />
            </div>
            <Box label="Browser" sub="Chromium · FF · WebKit" color={c.playwright} style={{ width: 220 }} />
          </div>
        </Panel>
      </div>

      <div
        style={{
          marginTop: 36,
          fontSize: 30,
          fontWeight: 600,
          color: c.text,
          textAlign: "center",
          opacity: takeawayOpacity,
          translate: `0px ${takeawayUp}px`,
        }}
      >
        Same run-loop = tight feedback, but boxed in.{"  "}External driver = more reach and speed.
      </div>
    </AbsoluteFill>
  );
};
