import { iconPaths } from "./paths";

const { viewBox, d, fillRule } = iconPaths.GitHub;

export function GitHubIcon() {
  return (
    <svg
      width="98"
      height="96"
      viewBox={viewBox}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>GitHub</title>
      <path fillRule={fillRule} clipRule={fillRule} d={d} />
    </svg>
  );
}
