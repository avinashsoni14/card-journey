import Box from "@mui/material/Box";
import { SelectableTile } from "../../../design-system";

export interface BankGridProps {
  banks: string[];
  selected: string | null;
  onSelect: (bank: string) => void;
}

export function BankGrid({ banks, selected, onSelect }: BankGridProps) {
  return (
    <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 1 }}>
      {banks.map((bank) => (
        <SelectableTile key={bank} selected={bank === selected} onClick={() => onSelect(bank)}>
          {bank}
        </SelectableTile>
      ))}
    </Box>
  );
}
