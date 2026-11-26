# vue

The web frontend: Vue 3, TypeScript, Vuetify, and UnoCSS, built with Vite.

| Path                        | Content                                                                                                                 |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `src/main.ts`               | Entry: loads the fonts, installs vue-i18n, Vuetify and the router, mounts `App.vue`.                                    |
| `src/App.vue`               | The shell: the sidebar with its counts, the admin view and profile banners, the toast.                                  |
| `src/router.ts`             | Routes and the session guards. A module adds its pages here.                                                            |
| `src/plugins/vuetify.ts`    | The Vuetify instance, its themes built from the tokens, and its locales.                                                |
| `src/plugins/i18n.ts`       | The vue-i18n instance, the first UI language, and the plural rules.                                                     |
| `src/plugins/fonts.ts`      | The hosted fonts: Onest and JetBrains Mono, in the latin and cyrillic subsets.                                          |
| `src/lib/`                  | Plain TypeScript: `tokens.ts` (the look), `api.ts` (the HTTP client), `sequence.ts` (request order), `testing.ts`.      |
| `src/lib/i18n/`             | The Romanian and Russian messages; `ro.ts` is the schema `ru.ts` must match.                                            |
| `src/use/`                  | Composables, auto-imported: the session, the language, the color theme, the admin view, the toast.                      |
| `src/components/`           | Shared components, auto-imported by path: `ui/` (controls), `page/` (page parts), `app/` (the shell).                   |
| `src/core/`                 | The core module: login, set password, the profile, and the admin organizations page.                                    |
| `src/device/`               | The device module: the device list and page, models, groups, integrations, the CSV import, and the admin device models. |
| `src/system/`               | The system module: the health page.                                                                                     |
| `src/types/`                | Global type declarations.                                                                                               |
| `packages.ts`               | The directories that auto-import scans.                                                                                 |
| `scripts/component-tags.ts` | Prints the tag of every component and checks the names.                                                                 |
| `uno.config.ts`             | UnoCSS: the token colours, the type scale, and the `app-*` shortcuts.                                                   |
| `public/layers.css`         | The CSS cascade layer order.                                                                                            |
| `index.html`                | The page, with a script that sets the stored color theme before the first paint.                                        |

`AGENTS.md` holds the rules, and `MODULE-BOUNDARIES.md` holds the placement rules.

## Run

From the repository root: `task dev` starts the Go server on :8080, and `task vue` starts the
dev server on :5173, which proxies `/api` to it.
