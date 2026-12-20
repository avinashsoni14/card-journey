import { createContainer } from "./container.js";
import { buildServer } from "./interfaces/http/server.js";

const port = Number(process.env.PORT ?? 3001);
buildServer(createContainer())
  .listen({ port, host: "0.0.0.0" })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
