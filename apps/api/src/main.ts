import { createContainer } from "./container.js";
import { buildServer } from "./interfaces/http/server.js";

const port = Number(process.env.PORT ?? 3001);
const settings = {
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  anthropicModel: process.env.ANTHROPIC_MODEL,
};
console.info(`Chat questions are understood by ${settings.anthropicApiKey ? "Claude" : "built-in rules (no ANTHROPIC_API_KEY)"}`);

buildServer(createContainer({}, settings))
  .listen({ port, host: "0.0.0.0" })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
