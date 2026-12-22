import type { CardBenefit, CardBenefits } from "@card-journey/shared";
import Link from "@mui/material/Link";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { formatFee, formatInr, formatPercent } from "../../../shared/format";

export function CardBenefitsView({ card }: { card: CardBenefits }) {
  return (
    <Stack spacing={1}>
      <Typography variant="h2">{card.name}</Typography>
      <Typography variant="body2" sx={{ color: "text.secondary" }}>
        {card.issuer} · {formatFee(card.annual_fee)}
      </Typography>
      {card.rewards_verified ? <RewardList card={card} /> : (
        <Typography>I know this card, but its rewards are not verified yet, so I cannot list them or compare it.</Typography>
      )}
      <Typography variant="caption" sx={{ color: "text.secondary" }}>
        {card.rewards_verified ? "Rules" : "Name and fee"} last verified on {card.last_verified}.{" "}
        <Link href={card.source_url} target="_blank" rel="noopener">
          Bank's page
        </Link>
      </Typography>
    </Stack>
  );
}

function RewardList({ card }: { card: CardBenefits }) {
  return (
    <>
      <List dense disablePadding>
        {card.benefits.map((benefit) => (
          <ListItem key={`${benefit.label}-${benefit.rate}`} disableGutters>
            <ListItemText primary={`${formatPercent(benefit.rate)} on ${benefit.label}`} secondary={describeCap(benefit)} />
          </ListItem>
        ))}
        <ListItem disableGutters>
          <ListItemText
            primary={`${formatPercent(card.base_rate)} on ${card.benefits.length > 0 ? "everything else" : "all spends"}`}
          />
        </ListItem>
      </List>
      {card.exclusions.length > 0 && (
        <Typography variant="body2">No rewards on {card.exclusions.join(", ")}.</Typography>
      )}
    </>
  );
}

function describeCap({ cap, cap_period }: CardBenefit): string {
  if (cap == null) return "No cap";
  return `Up to ${formatInr(cap)} per ${(cap_period ?? "period").replaceAll("_", " ")}`;
}
