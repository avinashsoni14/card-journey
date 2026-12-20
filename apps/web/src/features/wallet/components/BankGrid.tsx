import { Tile, TileGrid } from "../../../design-system";

export interface BankGridProps {
  banks: string[];
  selected: string | null;
  onSelect: (bank: string) => void;
}

export function BankGrid({ banks, selected, onSelect }: BankGridProps) {
  return (
    <TileGrid>
      {banks.map((bank) => (
        <Tile key={bank} selected={bank === selected} onClick={() => onSelect(bank)}>
          {bank}
        </Tile>
      ))}
    </TileGrid>
  );
}
