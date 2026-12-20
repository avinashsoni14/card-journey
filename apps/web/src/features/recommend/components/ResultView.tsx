import type { CardResult, Recommendation } from "@card-journey/shared";
import { Banner, Table, type Column } from "../../../design-system";
import { formatInr, formatPercent } from "../../../shared/format";

const columns: Column<CardResult>[] = [
  { header: "Card", render: (r) => r.card_name },
  { header: "Rule", render: (r) => r.rule_applied },
  { header: "Net ₹", render: (r) => formatInr(r.net_value_inr) },
  { header: "Effective", render: (r) => formatPercent(r.effective_rate) },
  { header: "Notes", render: (r) => r.warnings.join("; ") },
];

export function ResultView({ result }: { result: Recommendation }) {
  return (
    <section>
      <Banner>
        {result.best ? (
          <>
            Best card: <strong>{result.best.card_name}</strong>. You get approx. {formatInr(result.best.net_value_inr)} (
            {formatPercent(result.best.effective_rate)}).
          </>
        ) : (
          "None of your cards earn rewards here."
        )}
      </Banner>
      <Table columns={columns} rows={result.ranked} rowKey={(r) => r.card_id} />
    </section>
  );
}
