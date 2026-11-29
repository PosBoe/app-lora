// UnoCSS configuration. The values come from src/lib/tokens.ts, which is the
// one place a value of the app's look is written. Keep the theme selector and
// the layer names aligned with src/use/color-theme.ts and public/layers.css.
import { defineConfig, presetWind4 } from 'unocss'

import { COLOR_TOKENS, cssVariables, FONTS, TEXT } from './src/lib/tokens'

// A token is a CSS variable per theme, so a utility follows the theme with no
// `dark:` pair in markup. The token names replace the palette names that they
// share (red, green, amber), so markup cannot name a raw palette step.
const colors = Object.fromEntries(COLOR_TOKENS.map((name) => [name, `var(--${name})`]))

const text = Object.fromEntries(
  Object.entries(TEXT).map(([name, [fontSize, lineHeight]]) => [name, { fontSize, lineHeight }]),
)

export default defineConfig({
  presets: [
    presetWind4({
      preflights: { reset: true, theme: 'on-demand' },
      dark: {
        dark: '[data-theme="dark"]',
        light: '[data-theme="light"]',
      },
    }),
  ],
  theme: {
    colors,
    font: FONTS,
    text,
    shadow: { pop: 'var(--shadow)' },
  },
  preflights: [{ getCSS: () => cssVariables() }],
  shortcuts: {
    // An inline text link.
    'app-link': 'text-acc-fg no-underline hover:underline',
    // A section title inside a page.
    'app-title': 'text-title font-medium whitespace-nowrap',
    // A field label.
    'app-label': 'text-caption text-fg2',
  },
  outputToCssLayers: {
    cssLayerName: (layer) => (layer === 'properties' ? null : `uno-${layer}`),
  },
  content: {
    pipeline: {
      include: [/\/src\/.*\.(vue|[jt]sx?)($|\?)/],
    },
  },
})
