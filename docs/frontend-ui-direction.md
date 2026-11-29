# Frontend UI direction

This document records the design system for `vue/`. Where the app and this document disagree,
this document wins and the app changes. `vue/AGENTS.md` holds the operative rules that follow
from it.

## Target

- The look is dense and quiet: one accent color, low-contrast borders, subtle motion,
  keyboard-first. A strong color is for an alarm, an error, or a warning only.
- Spacing and radii come from Tailwind's scale through UnoCSS. Colors come from the tokens only.
- Light and dark are both first-class themes. Every token has a value in both from day one.
  Dark is the default.
- The consumers are AI agents and human developers in this repository. The system is not an npm
  package.

## Stack

| Layer                | Owner                       | Note                                             |
| -------------------- | --------------------------- | ------------------------------------------------ |
| Utilities            | UnoCSS with the Wind4 preset | Tailwind-compatible classes.                     |
| Shared components    | `vue/src/components/`       | Buttons, fields, tables, dialogs, page parts.    |
| Overlay behavior     | Vuetify                     | `v-dialog` and `v-menu` only.                    |
| Fonts                | `@fontsource` packages      | Onest for the UI, JetBrains Mono for code.       |
| State                | Composables in `src/use/`   | No Pinia, no Vuex.                               |
| HTTP                 | axios, in `src/lib/api.ts`  | One client, base path `/api/v1`.                 |

## Tokens

- `vue/src/lib/tokens.ts` is the only place a value of the look is written. It feeds the CSS
  variables of both themes and the UnoCSS theme (`vue/uno.config.ts`), and the Vuetify theme
  (`vue/src/plugins/vuetify.ts`). `vue/src/lib/tokens.spec.ts` checks that every theme defines
  every token.
- A token name is its CSS variable: `--bg`, `--bg2`, `--bg3` (grounds), `--line`, `--line2`
  (rules and control borders), `--fg`, `--fg2`, `--fg3` (ink), `--acc`, `--acc-fg`, `--acc-bg`,
  `--acc-on` (accent), `--red`, `--green`, `--amber` and their `-bg` tints (intent), `--scrim`,
  and `--shadow`.
- The theme keys on the `data-theme` attribute of `<html>`. `vue/src/use/color-theme.ts` sets
  it, keeps the Vuetify theme equal to it, and stores the choice in localStorage.
- The fonts are hosted with the app: `vue/src/plugins/fonts.ts` loads the latin, latin-ext, and
  cyrillic subsets. The UI loads no font from another server.
- The type scale is 13px body text, 12px captions and column headers, 11.5px chips, a 14px page
  title, and a 20px title for the login page and an empty state. A number in a table uses
  tabular figures.
- Radii: 6px for a button and a field, 10px for a chip, 8–10px for a card, 12px for a dialog.

## Components

- `vue/src/components/ui/` holds the controls: button, input, select, textarea, field,
  segmented control, filter pill and toggle, chip, checkbox, status dot, copy button, pager,
  table, and dialog. `vue/src/components/page/` holds the page parts: header, banner, empty
  state, and the not-found page. `vue/src/components/app/` holds the shell: sidebar and toast.
- Vuetify gives only overlay behavior: focus trap, Esc, scroll lock, and position. The look
  is the app's own.
- A dialog closes on an overlay click and on Esc. A dialog that shows a secret one time closes
  only from its button.
- A chart is plain SVG and HTML with token colors, so it follows the theme with no code.
- The controls keep the keyboard and screen reader contracts: `UiDialog` takes its name from its
  title, `UiSegmented` follows the radio group pattern (Tab reaches the chosen option, the arrows
  choose), and `UiField` names its error on the control inside it (`aria-describedby`,
  `aria-invalid`).
- A repeated pattern with a name and props is a component in `vue/src/components/`. A shortcut
  is only for a shell that has no props.

## Why

- **Semantic colors, not raw steps.** Two themes come free, an agent learns a short list of role
  names instead of the whole palette, and a review can tell a mistake from a choice.
- **Components, not shortcuts.** A component has typed props, shows up in auto-import, and
  `vue-tsc` checks its use. A shortcut is a string that drifts.
- **Own controls, Vuetify overlays.** A native input or select styled with tokens matches the
  design exactly and stays small. An overlay carries the most behavior and the least look, so
  Vuetify keeps it.
- **One tokens module, CSS variables in the markup.** Vuetify's theme needs literal sRGB colors
  for its variation math, so `toHex` converts the OKLCH tokens for it. Everything else reads the
  CSS variables.
