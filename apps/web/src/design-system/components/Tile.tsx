import type { ReactNode } from "react";
import { cx } from "../cx";

export function TileGrid({ children }: { children: ReactNode }) {
  return <div className="ds-tile-grid">{children}</div>;
}

export interface TileProps {
  selected?: boolean;
  onClick: () => void;
  children: ReactNode;
}

export function Tile({ selected = false, onClick, children }: TileProps) {
  return (
    <button type="button" className={cx("ds-tile", selected && "ds-tile--selected")} aria-pressed={selected} onClick={onClick}>
      {children}
    </button>
  );
}
