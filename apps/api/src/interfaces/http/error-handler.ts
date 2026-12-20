import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { IncompleteQueryError, ValidationError } from "../../domain/errors.js";

/** Maps application errors to HTTP responses. */
export function errorHandler(err: FastifyError | Error, req: FastifyRequest, reply: FastifyReply) {
  if (err instanceof IncompleteQueryError) {
    return reply.code(422).send({ error: err.code, missing: err.missing });
  }
  if (err instanceof ValidationError) {
    return reply.code(400).send({ error: err.message });
  }
  req.log.error(err);
  return reply.code(500).send({ error: "internal_error" });
}
