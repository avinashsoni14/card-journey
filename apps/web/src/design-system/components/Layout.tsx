import type { ReactNode } from "react";

export function Page({ children }: { children: ReactNode }) {
  return <main className="ds-page">{children}</main>;
}

export function Inline({ children }: { children: ReactNode }) {
  return <div className="ds-inline">{children}</div>;
}

export function List({ children }: { children: ReactNode }) {
  return <ul className="ds-list">{children}</ul>;
}

export function Banner({ children }: { children: ReactNode }) {
  return <div className="ds-banner" role="status">{children}</div>;
}
