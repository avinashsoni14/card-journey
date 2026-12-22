import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";

export interface SampleChipsProps {
  questions: string[];
  disabled: boolean;
  onAsk: (text: string) => void;
}

export function SampleChips({ questions, disabled, onAsk }: SampleChipsProps) {
  return (
    <Stack
      direction="row"
      role="group"
      aria-label="Sample questions"
      sx={{ gap: 1, px: 2, py: 1, flexShrink: 0, flexWrap: { xs: "nowrap", sm: "wrap" }, overflowX: "auto" }}
    >
      {questions.map((question) => (
        <Chip
          key={question}
          label={question}
          variant="outlined"
          color="primary"
          disabled={disabled}
          onClick={() => onAsk(question)}
          sx={{ flexShrink: 0 }}
        />
      ))}
    </Stack>
  );
}
