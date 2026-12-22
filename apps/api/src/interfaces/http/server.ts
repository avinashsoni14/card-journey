import Fastify from "fastify";
import type { Container } from "../../container.js";
import { whatsappRoutes } from "../whatsapp/webhook.routes.js";
import { errorHandler } from "./error-handler.js";
import { cardsRoutes } from "./routes/cards.routes.js";
import { chatRoutes } from "./routes/chat.routes.js";
import { recommendRoutes } from "./routes/recommend.routes.js";

export function buildServer(container: Container) {
  const app = Fastify({ logger: process.env.NODE_ENV !== "test" });
  app.setErrorHandler(errorHandler);
  app.get("/health", async () => ({ ok: true }));
  app.register(cardsRoutes(container), { prefix: "/cards" });
  app.register(recommendRoutes(container));
  app.register(chatRoutes(container));
  app.register(whatsappRoutes(container), { prefix: "/whatsapp" });
  return app;
}
