# Card Journey

Find the best credit/debit card for each transaction, through a web app and a WhatsApp bot.

This is a pnpm monorepo: the React web app (`apps/web`), the Node.js API and WhatsApp webhook (`apps/api`), and the shared rule engine, catalogue, parser and types (`packages/*`). See `CLAUDE.md` for the full product spec and section 8a for the layout.

```bash
corepack enable        # provides pnpm
pnpm install
pnpm dev               # API on :3001, web on :5173
pnpm test
```

To have Claude read the chat questions, copy `apps/api/.env.example` to `apps/api/.env` and set `ANTHROPIC_API_KEY`. Without it the chat understands simple questions like "70k on Amazon" with built-in rules.
