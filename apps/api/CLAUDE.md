# apps/api: backend conventions

Node.js + Fastify + TypeScript, organised as **clean architecture**. Read the root `CLAUDE.md` (sections 6, 8, 8a, 8b) first. Do not invent new patterns: copy the closest existing file.

## Layers and dependency rule

```
src/
  domain/            Ports (interfaces) and domain errors. Imports only @card-journey/shared.
  application/       Use cases. Import domain, rule-engine, query-parser, shared. Never Fastify or I/O.
  infrastructure/    Implementations of domain ports (YAML catalogue, clock, Claude chat interpreter; later Postgres, WhatsApp Graph API client).
  interfaces/
    http/            Fastify server, routes, error handler. Translate HTTP <-> use case input/output.
    whatsapp/        Webhook routes, conversation state machine, reply formatter.
  container.ts       Composition root: the ONLY place that creates infrastructure and wires it into use cases.
  main.ts            Starts the server.
```

Dependencies point inwards only: `interfaces → application → domain`, and `infrastructure → domain`. Nothing in `domain` or `application` imports from `infrastructure` or `interfaces`. The reward maths lives in `packages/rule-engine`, never in the API.

## Fixed patterns

**Port** (`domain/ports.ts`): an interface named for what it provides, e.g. `CatalogueRepository`, `Clock`, later `WalletRepository`, `MessageSender`.

**Use case** (`application/<verb>-<noun>.use-case.ts`): one class per use case, dependencies injected through the constructor as ports, one public `execute(input)` method. Throw domain errors (`ValidationError`, `IncompleteQueryError`, ...); never return HTTP codes.

```ts
export class RecommendCardUseCase {
  constructor(private readonly catalogue: CatalogueRepository, private readonly clock: Clock) {}
  execute(input: RecommendCardInput): Recommendation { ... }
}
```

**Infrastructure adapter** (`infrastructure/<area>/<name>.<kind>.ts`, e.g. `yaml-catalogue.repository.ts`): a class that `implements` a port. No business rules.

**Route** (`interfaces/http/routes/<area>.routes.ts`): a function that takes the `Container` and returns a Fastify plugin. Handlers only map the request to a use case call and return its result. No logic, no try/catch: errors go to `error-handler.ts`, which maps domain errors to status codes.

```ts
export const cardsRoutes = ({ listBanks }: Container): FastifyPluginAsync => async (app) => {
  app.get("/banks", async () => ({ banks: listBanks.execute() }));
};
```

**Domain error**: a class in `domain/errors.ts` with a stable `code`. Add its HTTP mapping in `interfaces/http/error-handler.ts` in the same change.

**WhatsApp**: the webhook and the state machine call the same use cases as HTTP. Formatting for WhatsApp lives in `interfaces/whatsapp/reply-formatter.ts` (rules in root CLAUDE.md section 9).

## Adding a feature (checklist)

1. Port(s) in `domain/` if new I/O is needed.
2. Use case in `application/`, with a unit test using in-memory fakes of the ports.
3. Infrastructure implementation of any new port.
4. Wire it in `container.ts`.
5. Route in `interfaces/http/routes/` (and/or WhatsApp handler) plus an `app.inject` test in `apps/api/test/`.
