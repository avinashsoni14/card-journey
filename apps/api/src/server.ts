import Fastify from "fastify";
import { cardsRoutes } from "./routes/cards.js";
import { recommendRoutes } from "./routes/recommend.js";
import { whatsappRoutes } from "./whatsapp/webhook.js";

export function buildServer() {
  const app = Fastify({ logger: process.env.NODE_ENV !== "test" });
  app.get("/health", async () => ({ ok: true }));
  app.register(cardsRoutes, { prefix: "/cards" });
  app.register(recommendRoutes);
  app.register(whatsappRoutes, { prefix: "/whatsapp" });
  return app;
}
