import { useState, type FormEvent } from "react";
import { Button, Inline, TextField } from "../../../design-system";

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
    <form onSubmit={submit}>
      <Inline>
        <TextField value={text} onChange={(e) => setText(e.target.value)} placeholder='e.g. "70k on Amazon"' aria-label="Your purchase" />
        <Button type="submit" disabled={disabled || !text}>
          Find my best card
        </Button>
      </Inline>
    </form>
  );
}
