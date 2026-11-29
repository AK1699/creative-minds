import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { c, interFont } from "../compareTheme";
import { SceneTitle } from "../ui";

type Cell = { kind: "free" | "paid"; note: string };

const ROWS: { label: string; cypress: Cell; playwright: Cell }[] = [
  {
    label: "The test runner itself",
    cypress: { kind: "free", note: "MIT" },
    playwright: { kind: "free", note: "Apache-2.0" },
  },
  {
    label: "Parallel orchestration",
    cypress: { kind: "paid", note: "Cypress Cloud" },
    playwright: { kind: "free", note: "workers + --shard" },
  },
  {
    label: "Dashboard & run analytics",
    cypress: { kind: "paid", note: "Cypress Cloud" },
    playwright: { kind: "free", note: "HTML report + Trace Viewer" },
  },
  {
    label: "Flake detection / Test Replay",
    cypress: { kind: "paid", note: "Cloud · Team+" },
    playwright: { kind: "free", note: "retries + traces" },
  },
  {
    label: "AI flake diagnosis / MCP",
    cypress: { kind: "paid", note: "Cloud MCP" },
    playwright: { kind: "free", note: "agents + MCP" },
  },
];

const Tag: React.FC<{ cell: Cell }> = ({ cell }) => {
  const free = cell.kind === "free";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <span
        style={{
          backgroundColor: free ? c.good : c.warn,
          color: c.bg,
          fontWeight: 800,
          fontSize: 24,
          padding: "8px 20px",
          borderRadius: 999,
          fontFamily: interFont,
        }}
      >
        {free ? "FREE" : "PAID"}
      </span>
      <span style={{ fontSize: 20, color: c.muted }}>{cell.note}</span>
    </div>
  );
};

export const PricingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: c.bg, fontFamily: interFont, padding: 90 }}>
      <SceneTitle>Both are free — until you want scale</SceneTitle>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", marginTop: 40 }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", paddingBottom: 18, borderBottom: `2px solid ${c.line}` }}>
          <div style={{ flex: 1, fontSize: 26, color: c.faint }}>Capability</div>
          <div style={{ width: 340, textAlign: "center", fontSize: 32, fontWeight: 800, color: c.cypress }}>
            Cypress
          </div>
          <div style={{ width: 340, textAlign: "center", fontSize: 32, fontWeight: 800, color: c.playwright }}>
            Playwright
          </div>
        </div>

        {ROWS.map((row, i) => {
          const sp = spring({ frame: frame - 12 - i * 8, fps, config: { damping: 200 } });
          const up = interpolate(sp, [0, 1], [26, 0]);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                flex: 1,
                borderBottom: `1px solid ${c.line}`,
                opacity: sp,
                translate: `0px ${up}px`,
              }}
            >
              <div style={{ flex: 1, fontSize: 32, fontWeight: 600, color: c.text }}>{row.label}</div>
              <div style={{ width: 340, display: "flex", justifyContent: "center" }}>
                <Tag cell={row.cypress} />
              </div>
              <div style={{ width: 340, display: "flex", justifyContent: "center" }}>
                <Tag cell={row.playwright} />
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
