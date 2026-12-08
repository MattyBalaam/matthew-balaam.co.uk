// Plain design tokens shared by the vanilla-extract theme (screen and print)
// and the generated PDF, so both outputs come from one source.

export const palette = {
  body: "rgba(0, 0, 0, 0.9)",
  subtleOffWhite: "#fafcfa",
  ice: "#007f98",
  fire: "#c25600",
  prince: "#c53fa6",
  stone: "rgb(55 55 55 / 0.8)",
} as const;

export const fonts = {
  sans: "Theinhardt",
  serif: "Calluna",
} as const;

export const tokens = {
  palette,
  bodyMargin: "2em",
  headerSize: "1.6rem",
  headerMarginTop: "0.15rem",
  lineHeightBody: "1.35rem",
  lineHeightHeader: "2.7rem",
  columnGap: "3em",
  fontInfo: `"${fonts.sans}", sans-serif`,
  fontHeader: `"${fonts.sans}", sans-serif`,
  sectionDecorationWidth: "0.075rem",
  rhythmVertical: "1.35rem",
  rhythmVerticalHalf: "0.675rem",
  rhythmVertical2: "2.7rem",
} as const;

// Root font size when printing, which the PDF matches
export const printRootFontSizePt = 9;

/**
 * Convert a token length (rem, em or pt) into PDF points, treating em as rem
 * because the PDF has no cascade to resolve it against.
 */
export function toPt(value: string, rootPt = printRootFontSizePt): number {
  const match = /^(-?[\d.]+)(rem|em|pt)$/.exec(value.trim());

  if (!match) throw new Error(`Cannot convert "${value}" to points`);

  const amount = Number(match[1]);

  return match[2] === "pt" ? amount : amount * rootPt;
}
