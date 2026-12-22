import type { FastifyPluginAsync } from "fastify";
import type { Container } from "../../../container.js";

/** Catalogue API used by the web card grid and the WhatsApp list builder. */
export const cardsRoutes =
  ({ listBanks, listCards }: Container): FastifyPluginAsync =>
  async (app) => {
    app.get("/banks", async () => ({ banks: listBanks.execute() }));

    app.get<{ Querystring: { bank?: string; search?: string } }>("/catalogue", async (req) => ({
      cards: listCards.execute(req.query.bank, req.query.search),
    }));
  };
