import { useState, type FormEvent } from "react";
import SendIcon from "@mui/icons-material/Send";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";

export interface ChatInputProps {
  disabled: boolean;
  onSend: (text: string) => void;
}

export function ChatInput({ disabled, onSend }: ChatInputProps) {
  const [text, setText] = useState("");
  const message = text.trim();

  function submit(e: FormEvent) {
    e.preventDefault();
    if (disabled || !message) return;
    onSend(message);
    setText("");
  }

  return (
    <Stack
      component="form"
      onSubmit={submit}
      direction="row"
      spacing={1}
      sx={{ alignItems: "center", p: 2, pt: 1, flexShrink: 0 }}
    >
      <TextField
        label="Your message"
        placeholder="70k on Amazon"
        autoComplete="off"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <IconButton type="submit" color="primary" size="large" aria-label="Send" disabled={disabled || !message}>
        <SendIcon />
      </IconButton>
    </Stack>
  );
}
