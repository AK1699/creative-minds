import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { c, interFont } from "../compareTheme";
import { SceneTitle, Mark } from "../ui";

type Verdict = { mark: "yes" | "no" | "partial"; note: string };

const ROWS: { label: string; cypress: Verdict; playwright: Verdict }[] = [
  {
    label: "Languages",
    cypress: { mark: "partial", note: "JS / TS only" },
    playwright: { mark: "yes", note: "JS·TS·Py·Java·.NET" },
  },
  {
    label: "Browsers (real WebKit / Safari)",
    cypress: { mark: "partial", note: "WebKit experimental" },
    playwright: { mark: "yes", note: "Chromium·FF·WebKit" },
  },
  {
    label: "Multi-tab / origin / iframe",
    cypress: { mark: "partial", note: "cy.origin + plugins" },
    playwright: { mark: "yes", note: "native" },
  },
  {
    label: "API testing",
    cypress: { mark: "partial", note: "cy.request, limited" },
    playwright: { mark: "yes", note: "APIRequestContext" },
  },
  {
    label: "Mobile / device emulation",
    cypress: { mark: "no", note: "viewport resize only" },
    playwright: { mark: "yes", note: "device emulation" },
  },
  {
    label: "Auto-wait / anti-flake",
    cypress: { mark: "yes", note: "retry-ability" },
    playwright: { mark: "yes", note: "web-first assertions" },
  },
];

const VCell: React.FC<{ v: Verdict }> = ({ v }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
    <Mark type={v.mark} />
    <span style={{ fontSize: 20, color: c.muted, textAlign: "center" }}>{v.note}</span>
  </div>
);

export const MatrixScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: c.bg, fontFamily: interFont, padding: 90 }}>
      <SceneTitle>Feature by feature</SceneTitle>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", marginTop: 32 }}>
        <div style={{ display: "flex", alignItems: "center", paddingBottom: 14, borderBottom: `2px solid ${c.line}` }}>
          <div style={{ flex: 1, fontSize: 24, color: c.faint }}>Capability</div>
          <div style={{ width: 320, textAlign: "center", fontSize: 30, fontWeight: 800, color: c.cypress }}>
            Cypress
          </div>
          <div style={{ width: 320, textAlign: "center", fontSize: 30, fontWeight: 800, color: c.playwright }}>
            Playwright
          </div>
        </div>

        {ROWS.map((row, i) => {
          const sp = spring({ frame: frame - 10 - i * 7, fps, config: { damping: 200 } });
          const up = interpolate(sp, [0, 1], [22, 0]);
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
              <div style={{ flex: 1, fontSize: 30, fontWeight: 600, color: c.text }}>{row.label}</div>
              <div style={{ width: 320, display: "flex", justifyContent: "center" }}>
                <VCell v={row.cypress} />
              </div>
              <div style={{ width: 320, display: "flex", justifyContent: "center" }}>
                <VCell v={row.playwright} />
              </div>
            </div>
          );
        })}

        <div style={{ fontSize: 20, color: c.faint, marginTop: 16 }}>
          ✓ full · ~ partial / with setup · ✕ not really
        </div>
      </div>
    </AbsoluteFill>
  );
};
