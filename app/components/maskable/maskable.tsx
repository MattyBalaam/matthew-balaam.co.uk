import { Children, type ReactNode } from "react";
import { useSearchParams } from "react-router";

import { isMasked, maskText } from "~/utilities/mask";

export function Maskable({ children }: { children: ReactNode }) {
  const [searchParams] = useSearchParams();

  if (!isMasked(searchParams)) return children;

  if (typeof children === "string") {
    return maskText(children);
  }

  return Children.count(children) > 1
    ? Children.map(children, (child) => {
        return <Maskable>{child}</Maskable>;
      })
    : children;
}
