// WhatsApp Business Cloud API webhook (Journey A).
// TODO: onboarding state machine (bank -> card list messages), wallet storage,
// and sending replies through the Graph API. For now it acknowledges and logs.
import type { FastifyPluginAsync } from "fastify";
import type { Container } from "../../container.js";

export const whatsappRoutes =
  (_container: Container): FastifyPluginAsync =>
  async (app) => {
    // Meta's webhook verification handshake.
    app.get<{ Querystring: Record<string, string> }>("/webhook", async (req, reply) => {
      const q = req.query;
      if (q["hub.mode"] === "subscribe" && q["hub.verify_token"] === process.env.WHATSAPP_VERIFY_TOKEN) {
        return reply.type("text/plain").send(q["hub.challenge"]);
      }
      return reply.code(403).send();
    });

    app.post("/webhook", async (req, reply) => {
      app.log.info({ body: req.body }, "whatsapp webhook received");
      // Acknowledge fast; WhatsApp retries on slow or non-200 responses.
      return reply.code(200).send();
    });
  };
