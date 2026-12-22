import type { CardResult, Recommendation } from "@card-journey/shared";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { DataTable, type Column } from "../../../design-system";
import { formatInr, formatPercent } from "../../../shared/format";

const isVerified = (result: CardResult) => result.rule_applied !== "not_verified";

const columns: Column<CardResult>[] = [
  { header: "Card", render: (r) => <CardCell result={r} /> },
  { header: "You get", render: (r) => (isVerified(r) ? formatInr(r.net_value_inr) : "–") },
  { header: "Rate", render: (r) => (isVerified(r) ? formatPercent(r.effective_rate) : "–") },
];

export interface RecommendationViewProps {
  place: string;
  recommendation: Recommendation;
}

export function RecommendationView({ place, recommendation: { query, best, ranked } }: RecommendationViewProps) {
  return (
    <Stack spacing={1.5}>
      <Typography variant="body2" sx={{ color: "text.secondary" }}>
        {formatInr(query.amount)} · {place}
      </Typography>
      {best ? (
        <Box>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            Best card
          </Typography>
          <Typography variant="h2" sx={{ color: "success.main" }}>
            {best.card_name}
          </Typography>
          <Typography>
            You get approx. {formatInr(best.net_value_inr)} back ({formatPercent(best.effective_rate)}).
          </Typography>
        </Box>
      ) : (
        <Typography>
          {ranked.every(isVerified)
            ? "None of your cards earn rewards here. Use the one with the lowest fees."
            : "I cannot name a best card, because the rewards of some of your cards are not verified yet."}
        </Typography>
      )}
      {query.merchant == null && (
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          I have no rules for this exact shop, so I used each card's general rates.
        </Typography>
      )}
      {query.emi_requested && (
        <Typography variant="body2" sx={{ color: "warning.main" }}>
          Many cards give no rewards on EMI, and these amounts do not allow for that. Check the bank's page first.
        </Typography>
      )}
      <DataTable columns={columns} rows={ranked} rowKey={(r) => r.card_id} />
    </Stack>
  );
}

function CardCell({ result }: { result: CardResult }) {
  return (
    <>
      <Typography variant="body2">{result.card_name}</Typography>
      {result.warnings.map((warning) => (
        <Typography key={warning} variant="caption" sx={{ color: "text.secondary" }} component="p">
          {warning}
        </Typography>
      ))}
      {isVerified(result) && (
        <Link href={result.source_url} target="_blank" rel="noopener" variant="caption">
          Bank's page, checked {result.last_verified}
        </Link>
      )}
    </>
  );
}
