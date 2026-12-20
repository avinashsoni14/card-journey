// First cut of the web journey: guest wallet (bank -> cards), Ask, Result.
// Sign-in, saved wallet and the full result view come next (CLAUDE.md section 4).
import { useEffect, useState } from "react";
import type { Recommendation } from "@card-journey/shared";
import { getBanks, getCards, recommend, type CatalogueCard } from "./api";

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function App() {
  const [banks, setBanks] = useState<string[]>([]);
  const [bank, setBank] = useState<string | null>(null);
  const [bankCards, setBankCards] = useState<CatalogueCard[]>([]);
  const [wallet, setWallet] = useState<CatalogueCard[]>([]);
  const [prime, setPrime] = useState(false);
  const [text, setText] = useState("");
  const [result, setResult] = useState<Recommendation | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getBanks().then(setBanks).catch((e) => setError(String(e)));
  }, []);

  useEffect(() => {
    if (bank) getCards(bank).then(setBankCards).catch((e) => setError(String(e)));
  }, [bank]);

  const toggle = (card: CatalogueCard) =>
    setWallet((w) => (w.some((c) => c.card_id === card.card_id) ? w.filter((c) => c.card_id !== card.card_id) : [...w, card]));

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      setResult(await recommend(text, wallet.map((c) => ({ card_id: c.card_id })), { amazon_prime: prime }));
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <main>
      <h1>Card Journey</h1>
      <p>Pick your cards, then ask which one to use.</p>

      <section>
        <h2>1. Your cards</h2>
        <div className="grid">
          {banks.map((b) => (
            <button key={b} className={b === bank ? "tile active" : "tile"} onClick={() => setBank(b)}>
              {b}
            </button>
          ))}
        </div>
        {bank && (
          <ul className="cards">
            {bankCards.map((c) => (
              <li key={c.card_id}>
                <label>
                  <input type="checkbox" checked={wallet.some((w) => w.card_id === c.card_id)} onChange={() => toggle(c)} />
                  <strong>{c.name}</strong> · ₹{inr.format(c.annual_fee)}/yr {c.highlight && <em>· {c.highlight}</em>}
                </label>
              </li>
            ))}
          </ul>
        )}
        <p>
          {wallet.length} card(s) selected. <label><input type="checkbox" checked={prime} onChange={(e) => setPrime(e.target.checked)} /> Amazon Prime member</label>
        </p>
      </section>

      <section>
        <h2>2. Ask</h2>
        <form onSubmit={ask}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder='e.g. "70k on Amazon"' />
          <button type="submit" disabled={!wallet.length || !text}>Find my best card</button>
        </form>
      </section>

      {error && <p className="error">{error}</p>}

      {result && (
        <section>
          {result.best ? (
            <div className="banner">
              Best card: <strong>{result.best.card_name}</strong>. You get approx. ₹{inr.format(result.best.net_value_inr)} (
              {(result.best.effective_rate * 100).toFixed(1)}%).
            </div>
          ) : (
            <div className="banner">None of your cards earn rewards here.</div>
          )}
          <table>
            <thead>
              <tr><th>Card</th><th>Rule</th><th>Net ₹</th><th>Effective</th><th>Notes</th></tr>
            </thead>
            <tbody>
              {result.ranked.map((r) => (
                <tr key={r.card_id}>
                  <td>{r.card_name}</td>
                  <td>{r.rule_applied}</td>
                  <td>₹{inr.format(r.net_value_inr)}</td>
                  <td>{(r.effective_rate * 100).toFixed(1)}%</td>
                  <td>{r.warnings.join("; ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  );
}
