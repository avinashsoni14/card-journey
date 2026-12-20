import type { FastifyPluginAsync } from "fastify";
import { parseQuery } from "@card-journey/query-parser";
import { recommend } from "@card-journey/rule-engine";
import type { Profile, Query, WalletCard } from "@card-journey/shared";
import { catalogue, merchants, offers, today } from "../data.js";

interface RecommendBody {
  /** Free text ("70k on Amazon") or a structured query from the web form. */
  text?: string;
  query?: Query;
  wallet: WalletCard[];
  profile?: Profile;
}

export const recommendRoutes: FastifyPluginAsync = async (app) => {
  app.post<{ Body: RecommendBody }>("/recommend", async (req, reply) => {
    const { text, wallet, profile = {} } = req.body ?? ({} as RecommendBody);
    if (!Array.isArray(wallet) || wallet.length === 0) {
      return reply.code(400).send({ error: "wallet must list at least one card" });
    }
    let query = req.body.query;
    if (!query) {
      if (!text) return reply.code(400).send({ error: "send text or query" });
      const parsed = parseQuery(text, merchants, today());
      if (!parsed.ok) return reply.code(422).send({ error: "incomplete_query", missing: parsed.missing });
      query = parsed.query;
    }
    return recommend({ query, wallet, profile, catalogue, offers });
  });
};
