import { iconPaths } from "./paths";

const { viewBox, d } = iconPaths.LinkedIn;

export function LinkedInIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      data-supported-dps="24x24"
      fill="currentColor"
      width="24"
      height="24"
      focusable="false"
    >
      <title>Linked In</title>
      <path d={d}></path>
    </svg>
  );
}
