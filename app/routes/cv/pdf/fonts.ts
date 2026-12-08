import { Font } from "@react-pdf/renderer";

import { fonts } from "~/css/tokens";
// Inlined as data URLs so the server bundle carries the fonts with it
// (react-pdf reads .woff but not .woff2)
import calluna from "~/fonts/Calluna-Regular.woff?inline";
import theinhardtLight from "~/fonts/Theinhardt-Lt.woff?inline";
import theinhardt from "~/fonts/Theinhardt-Rg.woff?inline";

let registered = false;

export function registerPdfFonts() {
  if (registered) return;
  registered = true;

  Font.register({
    family: fonts.sans,
    fonts: [
      { src: theinhardt, fontWeight: 400 },
      { src: theinhardtLight, fontWeight: 300 },
    ],
  });
  Font.register({ family: fonts.serif, src: calluna });

  // Keep words whole, as the site does
  Font.registerHyphenationCallback((word) => [word]);
}
