import type { ReactNode } from "react";
import Box from "@mui/material/Box";

export interface BubbleProps {
  from: "user" | "bot";
  children: ReactNode;
}

export function Bubble({ from, children }: BubbleProps) {
  const isUser = from === "user";
  return (
    <Box sx={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start" }}>
      <Box
        sx={{
          maxWidth: { xs: "92%", sm: "80%" },
          px: 2,
          py: 1.25,
          borderRadius: 2,
          overflowWrap: "break-word",
          bgcolor: isUser ? "primary.main" : "action.hover",
          color: isUser ? "primary.contrastText" : "text.primary",
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
