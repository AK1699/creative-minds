import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadBarlow } from "@remotion/google-fonts/BarlowCondensed";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

export const { fontFamily: displayFont } = loadAnton();
export const { fontFamily: bodyFont } = loadBarlow();
export const { fontFamily: interFont } = loadInter();

// Warm retro record-shop palette.
export const palette = {
  paper: "#F4E9D8",
  ink: "#1A1612",
  vinyl: "#141210",
  orange: "#E24E1B",
  mustard: "#E9A200",
  teal: "#1F7A6D",
};
