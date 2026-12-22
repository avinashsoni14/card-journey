import type { ChatReply, Profile, WalletCard } from "@card-journey/shared";
import { apiFetch } from "../../shared/http";

export interface ChatRequest {
  text: string;
  pending_text?: string;
  previous_texts: string[];
  wallet: WalletCard[];
  profile: Profile;
}

export function sendChatMessage(request: ChatRequest): Promise<ChatReply> {
  return apiFetch<ChatReply>("/chat", { method: "POST", body: JSON.stringify(request) });
}
