import { Easing } from "remotion";
import { interFont } from "../theme";

export { interFont };

export const EASE = Easing.bezier(0.16, 1, 0.3, 1);

// Distinct accent per tool (green vs blue) so the two columns never blur
// together, plus semantic colours for the comparison marks.
export const c = {
  bg: "#0E1116",
  surface: "#1A1F28",
  surface2: "#232A36",
  text: "#F5F7FA",
  muted: "rgba(245,247,250,0.58)",
  faint: "rgba(245,247,250,0.38)",
  line: "rgba(245,247,250,0.10)",
  cypress: "#2FB380", // green
  playwright: "#5B8DEF", // blue
  good: "#39D4A5",
  bad: "#FF6B5E",
  warn: "#FFC24B",
};
