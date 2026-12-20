import type { ReactNode } from "react";
import { cx } from "../cx";

export function Heading({ level, children }: { level: 1 | 2; children: ReactNode }) {
  return level === 1 ? <h1 className="ds-heading-1">{children}</h1> : <h2 className="ds-heading-2">{children}</h2>;
}

export function Text({ tone = "default", children }: { tone?: "default" | "muted" | "danger"; children: ReactNode }) {
  return <p className={cx("ds-text", tone !== "default" && `ds-text--${tone}`)}>{children}</p>;
}
