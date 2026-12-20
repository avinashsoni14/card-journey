import type { FastifyPluginAsync } from "fastify";
import type { RecommendCardInput } from "../../../application/recommend-card.use-case.js";
import type { Container } from "../../../container.js";

export const recommendRoutes =
  ({ recommendCard }: Container): FastifyPluginAsync =>
  async (app) => {
    app.post<{ Body: RecommendCardInput }>("/recommend", async (req) =>
      recommendCard.execute(req.body ?? ({} as RecommendCardInput)),
    );
  };
