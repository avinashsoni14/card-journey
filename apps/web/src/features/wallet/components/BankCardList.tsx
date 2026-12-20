import { Checkbox, List } from "../../../design-system";
import { formatInr } from "../../../shared/format";
import type { CatalogueCard } from "../types";

export interface BankCardListProps {
  cards: CatalogueCard[];
  isSelected: (cardId: string) => boolean;
  onToggle: (card: CatalogueCard) => void;
}

export function BankCardList({ cards, isSelected, onToggle }: BankCardListProps) {
  return (
    <List>
      {cards.map((card) => (
        <li key={card.card_id}>
          <Checkbox checked={isSelected(card.card_id)} onChange={() => onToggle(card)}>
            <strong>{card.name}</strong> · {formatInr(card.annual_fee)}/yr
            {card.highlight && <em> · {card.highlight}</em>}
          </Checkbox>
        </li>
      ))}
    </List>
  );
}
