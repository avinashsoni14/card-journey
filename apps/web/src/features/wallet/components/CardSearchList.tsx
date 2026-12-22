import Checkbox from "@mui/material/Checkbox";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import type { CatalogueCard } from "../types";
import { describeCard } from "./describeCard";

export interface CardSearchListProps {
  cards: CatalogueCard[];
  isSelected: (cardId: string) => boolean;
  onToggle: (card: CatalogueCard) => void;
}

export function CardSearchList({ cards, isSelected, onToggle }: CardSearchListProps) {
  return (
    <List dense disablePadding>
      {cards.map((card) => (
        <ListItem key={card.card_id} disablePadding divider>
          <ListItemButton onClick={() => onToggle(card)}>
            <ListItemIcon>
              <Checkbox
                edge="start"
                checked={isSelected(card.card_id)}
                tabIndex={-1}
                disableRipple
                slotProps={{ input: { "aria-label": card.name } }}
              />
            </ListItemIcon>
            <ListItemText primary={card.name} secondary={describeCard(card)} />
          </ListItemButton>
        </ListItem>
      ))}
    </List>
  );
}
