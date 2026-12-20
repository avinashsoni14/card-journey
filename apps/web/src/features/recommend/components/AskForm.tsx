import { useState, type FormEvent } from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";

export interface AskFormProps {
  disabled: boolean;
  onAsk: (text: string) => void;
}

export function AskForm({ disabled, onAsk }: AskFormProps) {
  const [text, setText] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    onAsk(text);
  }

  return (
    <Stack component="form" onSubmit={submit} direction={{ xs: "column", sm: "row" }} spacing={1}>
      <TextField label="Your purchase" placeholder='e.g. "70k on Amazon"' value={text} onChange={(e) => setText(e.target.value)} />
      <Button type="submit" size="large" disabled={disabled || !text} sx={{ flexShrink: 0 }}>
        Find my best card
      </Button>
    </Stack>
  );
}
