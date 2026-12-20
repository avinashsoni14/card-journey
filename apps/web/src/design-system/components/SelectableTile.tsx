import type { ReactNode } from "react";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import Typography from "@mui/material/Typography";

export interface SelectableTileProps {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}

/** A tappable tile (bank grid, later card grid) built from MUI Card. */
export function SelectableTile({ selected, onClick, children }: SelectableTileProps) {
  return (
    <Card sx={{ borderColor: selected ? "primary.main" : "divider", bgcolor: selected ? "action.selected" : "background.paper" }}>
      <CardActionArea onClick={onClick} aria-pressed={selected} sx={{ p: 1.5, textAlign: "center" }}>
        <Typography variant="body2">{children}</Typography>
      </CardActionArea>
    </Card>
  );
}
