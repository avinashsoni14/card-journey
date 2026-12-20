# apps/web: frontend conventions

React 19 + Vite + TypeScript, organised **feature-wise**, with **one design system used everywhere**. Read the root `CLAUDE.md` (sections 4, 8a, 8b) first. Do not invent new patterns: copy the closest existing feature.

## Folder structure

```
src/
  app/               App shell and top-level composition (later: router, providers).
  design-system/     Tokens + reusable components. The only place with CSS.
    tokens.css         Colours, spacing, font sizes, radii (CSS variables, --ds-*)
    components.css     Component styles; uses tokens only
    components/        Button, Tile, TileGrid, TextField, Checkbox, Table, Banner, Page, Inline, List, Heading, Text
    index.ts           Public exports
  features/
    <feature>/         e.g. wallet, recommend; later auth, history
      api.ts             Calls to the API for this feature (via shared/http.ts)
      use<Thing>.ts      Hooks holding the feature's state and logic
      types.ts           Feature-only types (shared API types come from @card-journey/shared)
      components/        Feature components, built only from design-system components
      index.ts           Public surface; other code imports the feature only from here
  shared/            Cross-feature helpers with no UI: http client, formatters (formatInr, formatPercent)
  main.tsx           Entry point
```

## Rules

- **Feature isolation:** a feature never imports another feature's internals, only its `index.ts` (e.g. `import type { WalletState } from "../../wallet"`). If two features need the same code, move it to `shared/` (no UI) or `design-system/` (UI).
- **Design system every time:** features use design-system components only. No `className`, inline `style`, raw colours, pixel sizes or new CSS files in `features/`. Need something new? Add a component (and its tokens-only CSS) to `design-system/`, export it from `index.ts`, then use it.
- **Design system component pattern:** one component per file in `design-system/components/`, a typed `Props` interface, CSS classes prefixed `ds-` (BEM-style modifiers `ds-tile--selected`), combined with `cx()`.
- **Data flow:** components stay presentational; API calls live in the feature's `api.ts`; state and side effects live in hooks (`useWallet`, `useRecommendation`). Components receive data and callbacks as props.
- **Money and numbers:** always format with `shared/format.ts` (Indian digit grouping). Never compute rewards in the browser; the API's rule engine is the single source of truth.
- **Accessibility:** inputs have labels (or `aria-label`), toggles use `aria-pressed`, status messages use `role="status"`.
- **Mobile first:** design for a phone width first (CLAUDE.md section 4.5).

## Adding a feature (checklist)

1. Create `features/<feature>/` with `api.ts`, a `use<Feature>.ts` hook, `components/`, and `index.ts`.
2. Build components from the design system only; add missing components to the design system first.
3. Export the feature's public pieces from `index.ts` and compose it in `app/`.
