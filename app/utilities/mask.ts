export const MASK_PARAM = "mask";

export function isMasked(searchParams: URLSearchParams) {
  return searchParams.get(MASK_PARAM) === "true";
}

/** Hide personal details while keeping the text's shape */
export function maskText(text: string) {
  return text.replace(/[A-Za-z0-9]/g, "_");
}
