import { iconPaths } from "./paths";

const { viewBox, d } = iconPaths.Bluesky;

export function BlueskyIcon() {
  return (
    <svg role="img" viewBox={viewBox} xmlns="http://www.w3.org/2000/svg">
      <title>Bluesky</title>
      <path d={d} />
    </svg>
  );
}
