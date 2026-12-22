import type { FastifyPluginAsync } from "fastify";
import type { AnswerChatInput } from "../../../application/answer-chat.use-case.js";
import type { Container } from "../../../container.js";

export const chatRoutes =
  ({ answerChat }: Container): FastifyPluginAsync =>
  async (app) => {
    app.post<{ Body: AnswerChatInput }>("/chat", async (req) =>
      answerChat.execute(req.body ?? ({} as AnswerChatInput)),
    );
  };
