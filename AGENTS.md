# AGENTS.md

## Context pointers
- **Domain vocabulary** (`Work Number`, `Active RJ`, `Target RJ`, `Held`, `Chain-Held`, `Bubble`, `Preview Card`) → read [GLOSSARY.md](GLOSSARY.md) when naming symbols, types, or UI copy.
- **Subsystem contracts, caches, and site/Shadow-DOM gotchas** → read [docs/architecture.md](docs/architecture.md) when changing `src/services/`, `src/enhancers/`, `src/components/`, or `src/styles/`.
- **Preen wire contracts** → verify against sibling repo `../preen/backend/go/internal/adapters/httpapi/` before changing Preen DTOs or routes.

## Toolchain & quality gate
- `node` and `pnpm` are pinned in [mise.toml](mise.toml); run `mise trust && mise install` on a fresh checkout.
- **Completion bar**: every code or doc edit passes `pnpm lint:fix && pnpm lint && pnpm build` with 0 warnings and emits `dist/preen-helper.user.js`.

## Working invariants
- **RJ-only scope**: accept 6- or 8-digit `RJ` codes only (`toCanonicalRj` for Preen APIs, `toRequestCode` for DLsite/ASMR/South-Plus URLs, raw page format for clipboard copy). On DLsite translation URLs (`/:rjid?translation=:id`), **Active RJ** is the `translation` ID.
- **Read-only Preen via `GM_xmlhttpRequest`**: route all cross-origin HTTP requests through `src/services/http.ts` against the single configured `preenBaseUrl`; keep Preen integration strictly read-only.
- **Shadow DOM & Variant B UI**: mount all UI inside `#preen-helper-shadow-host` using sharp-cornered Variant B Neo-Brutalist tokens (`0` radius, `#0D0D0D` / `#F4F4F0` / `#01C654` / `#D2FF00`, `14px` CJK body in `WenQuanYi Bitmap Song 16px`) and Chinese copy (`原作` / `父级` / `译版` / `简中` / `繁中`, keeping internal `A`/`B`/`C` shorthand out of UI labels).
- **Site interaction boundaries**: keep DLsite pages free of injected inline buttons, tables, and hover-style version chains; on Mirror Sites drive hover previews from wrapped `<span class="preen-helper-rj-token">` elements (no `<a>` link injection, no bulk-probing of all page RJs).
- **Reference isolation**: treat `prototype/` as read-only historical reference (ignored by ESLint, never imported by `src/`).
