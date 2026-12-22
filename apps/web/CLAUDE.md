# apps/web: frontend conventions

React 19 + Vite + TypeScript, organised **feature-wise**, with **Material UI (MUI) as the one design system used everywhere**. Read the root `CLAUDE.md` (sections 4, 8a, 8b) first. Do not invent new patterns: copy the closest existing feature.

## Folder structure

```
src/
  app/               App shell and top-level composition (later: router, providers).
  design-system/     Material UI setup and app-level composites
    theme.ts           The MUI theme: palette, typography, spacing, shape, component defaults
    DesignSystemProvider.tsx  ThemeProvider + CssBaseline; wraps the app once
    components/        App composites built from MUI (DataTable, PanelDialog)
    index.ts           Public exports
  features/
    <feature>/         e.g. wallet, chat; later history
      api.ts             Calls to the API for this feature (via shared/http.ts)
      use<Thing>.ts      Hooks holding the feature's state and logic
      storage.ts         Optional: browser localStorage for this feature (load/save/clear, versioned key)
      types.ts           Feature-only types (shared API types come from @card-journey/shared)
      components/        Feature components, built only from design-system components
      index.ts           Public surface; other code imports the feature only from here
  shared/            Cross-feature helpers with no UI: http client, formatters (formatInr, formatPercent)
  main.tsx           Entry point
```

## Rules

- **Feature isolation:** a feature never imports another feature's internals, only its `index.ts` (e.g. `import type { WalletState } from "../../wallet"`). If two features need the same code, move it to `shared/` (no UI) or `design-system/` (UI).
- **Material UI every time:** build UI from `@mui/material` components (Stack, Box, Typography, Button, TextField, Checkbox, List, Alert, Card, Table, ...) and the composites in `design-system/`. No plain HTML elements for UI, no CSS files, no `className`, no inline `style`, no other UI library.
- **Styling only through the theme:** use the `sx` prop with theme values (`color: "text.secondary"`, `bgcolor: "primary.main"`, `p: 2`, `gap: 1`), and component props (`variant`, `color`, `size`). No raw hex colours, no pixel spacing. To change the look, edit `design-system/theme.ts`. Set text colour in `sx`; Typography ignores a `color="text.secondary"` prop.
- **Imports:** one component or icon per import path (`import Button from "@mui/material/Button"`, `import SendIcon from "@mui/icons-material/Send"`), which keeps the dev server fast.
- **Composite pattern:** when the same MUI arrangement is needed in two places, make it a component in `design-system/components/` (one per file, typed `Props` interface, built only from MUI) and export it from `design-system/index.ts`.
- **Data flow:** components stay presentational; API calls live in the feature's `api.ts`; state and side effects live in hooks (`useWallet`, `useChat`). Components receive data and callbacks as props.
- **Local storage:** only a feature's `storage.ts` touches `localStorage`, copying `features/wallet/storage.ts`: one versioned key, a type guard on load, an empty default on bad data, errors swallowed so the page keeps working. The feature's hook loads it in a `useState` initialiser and saves in a `useEffect`. Never store card numbers or other secrets. There is no sign-in on the web.
- **Money and numbers:** always format with `shared/format.ts` (Indian digit grouping). Never compute rewards in the browser; the API's rule engine is the single source of truth.
- **Accessibility:** use MUI's `label` props (TextField `label`, FormControlLabel), toggles use `aria-pressed`, result messages use `role="status"`.
- **Mobile first:** design for a phone width first (CLAUDE.md section 4.5); use responsive `sx` / Stack props (`direction={{ xs: "column", sm: "row" }}`).

## Adding a feature (checklist)

1. Create `features/<feature>/` with `api.ts`, a `use<Feature>.ts` hook, `components/`, and `index.ts`.
2. Build components from MUI and `design-system/` composites only; style through the theme.
3. Export the feature's public pieces from `index.ts` and compose it in `app/`.
