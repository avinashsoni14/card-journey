import Checkbox from "@mui/material/Checkbox";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { formatInr } from "../../../shared/format";
import type { CatalogueCard } from "../types";

export interface BankCardListProps {
  cards: CatalogueCard[];
  isSelected: (cardId: string) => boolean;
  onToggle: (card: CatalogueCard) => void;
}

export function BankCardList({ cards, isSelected, onToggle }: BankCardListProps) {
  return (
    <List dense>
      {cards.map((card) => (
        <ListItem key={card.card_id} disablePadding divider>
          <ListItemButton onClick={() => onToggle(card)}>
            <ListItemIcon>
              <Checkbox edge="start" checked={isSelected(card.card_id)} tabIndex={-1} disableRipple slotProps={{ input: { "aria-label": card.name } }} />
            </ListItemIcon>
            <ListItemText
              primary={card.name}
              secondary={[`${formatInr(card.annual_fee)}/yr`, card.highlight].filter(Boolean).join(" · ")}
            />
          </ListItemButton>
        </ListItem>
      ))}
    </List>
  );
}
