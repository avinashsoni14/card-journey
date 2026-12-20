import type { FastifyPluginAsync } from "fastify";
import { cardsForBank, listBanks } from "@card-journey/catalogue";
import { catalogue } from "../data.js";

/** Catalogue API used by the web card grid and the WhatsApp list builder. */
export const cardsRoutes: FastifyPluginAsync = async (app) => {
  app.get("/banks", async () => ({ banks: listBanks(catalogue) }));

  app.get<{ Querystring: { bank?: string } }>("/catalogue", async (req) => {
    const cards = req.query.bank ? cardsForBank(catalogue, req.query.bank) : catalogue;
    return {
      cards: cards.map((c) => ({
        card_id: c.card_id,
        name: c.name,
        issuer: c.issuer,
        type: c.type,
        annual_fee: c.annual_fee,
        highlight: c.highlight ?? null,
        last_verified: c.last_verified,
      })),
    };
  });
};
