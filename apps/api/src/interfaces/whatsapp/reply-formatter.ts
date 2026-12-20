// WhatsApp reply formatter (CLAUDE.md section 9).
import type { Recommendation } from "@card-journey/shared";

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const rupees = (n: number) => `₹${inr.format(n)}`;
const pct = (r: number) => `${Math.round(r * 1000) / 10}%`;

export function formatRecommendation(rec: Recommendation): string {
  if (!rec.best) {
    return "None of your cards earn rewards on this transaction. Use the card with the lowest fees.";
  }
  const lines = [
    `Best card: *${rec.best.card_name}*`,
    `You get approx. ${rupees(rec.best.net_value_inr)} back (${pct(rec.best.effective_rate)}).`,
  ];
  const others = rec.ranked.filter((r) => r.card_id !== rec.best!.card_id);
  if (others.length) {
    lines.push("", "Your other cards:");
    others.slice(0, 6).forEach((r, i) => {
      const note = r.cap != null ? `, cap ${rupees(r.cap)}` : "";
      lines.push(`${i + 2}. ${r.card_name}: ${rupees(r.net_value_inr)} (${pct(r.rate)}${note})`);
    });
  }
  const tip = rec.best.warnings[0];
  if (tip) lines.push("", `Note: ${tip}`);
  lines.push("", 'Reply "details" for the breakdown.');
  return lines.join("\n");
}
