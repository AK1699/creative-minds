import { Easing } from "remotion";
import { interFont } from "../theme";

// Reuse the Inter face loaded centrally in theme.ts.
export { interFont };

// Shared entrance easing across every scene in the short.
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);

// Modern, cohesive dark palette with a rotating set of accents.
export const short = {
  bg: "#0E1116",
  surface: "#1A1F28",
  text: "#F5F7FA",
  muted: "rgba(245,247,250,0.58)",
  indigo: "#6C8CFF",
  mint: "#39D4A5",
  coral: "#FF6B5E",
  amber: "#FFC24B",
};
