// The design tokens. This is the one place a value of the app's look is
// written. The Vuetify theme (src/plugins/vuetify.ts), the UnoCSS theme and the
// CSS variables (uno.config.ts) all read it, so a value changes in one place.
//
// The names are the CSS variables: `--bg`, `--fg2`, `--acc-bg`. A utility uses
// the same name: `bg-bg2`, `text-fg3`, `border-line2`, `bg-acc-bg`.
//
// - Grounds, from the page to the raised control: bg, bg2, bg3.
// - Lines: line for a divider and a table rule, line2 for a control border.
// - Ink, from loudest to quietest: fg, fg2, fg3.
// - Accent: acc fills a primary button and a chart, acc-fg is a link and
//   accent text, acc-bg is a tint, acc-on is the ink on acc.
// - Intent: red is an alarm, an error, a delete; green is ok; amber is a
//   warning. Each has a -bg tint for a chip or a banner.

export type ThemeName = 'light' | 'dark'

export const THEMES: ThemeName[] = ['dark', 'light']

export const COLOR_TOKENS = [
  'bg',
  'bg2',
  'bg3',
  'line',
  'line2',
  'fg',
  'fg2',
  'fg3',
  'acc',
  'acc-fg',
  'acc-bg',
  'acc-on',
  'red',
  'red-bg',
  'green',
  'green-bg',
  'amber',
  'amber-bg',
  'scrim',
] as const

export const TOKEN_NAMES = [...COLOR_TOKENS, 'shadow'] as const

export type ColorToken = (typeof COLOR_TOKENS)[number]
export type TokenName = (typeof TOKEN_NAMES)[number]

export const TOKENS: Record<ThemeName, Record<TokenName, string>> = {
  dark: {
    bg: '#0d0e10',
    bg2: '#131417',
    bg3: '#1b1c20',
    line: '#222429',
    line2: '#2d2f35',
    fg: '#e8e9ec',
    fg2: '#a3a7af',
    fg3: '#7d818a',
    acc: 'oklch(0.64 0.15 272)',
    'acc-fg': 'oklch(0.78 0.11 272)',
    'acc-bg': 'oklch(0.64 0.15 272 / 0.16)',
    'acc-on': '#ffffff',
    red: 'oklch(0.7 0.16 25)',
    'red-bg': 'oklch(0.64 0.18 25 / 0.15)',
    green: 'oklch(0.76 0.13 155)',
    'green-bg': 'oklch(0.7 0.13 155 / 0.14)',
    amber: 'oklch(0.82 0.12 80)',
    'amber-bg': 'oklch(0.8 0.13 80 / 0.12)',
    scrim: 'rgba(0, 0, 0, 0.45)',
    shadow: '0 16px 48px rgba(0, 0, 0, 0.55)',
  },
  light: {
    bg: '#fbfbfc',
    bg2: '#f4f4f6',
    bg3: '#ebebee',
    line: '#e5e5e9',
    line2: '#d6d7dc',
    fg: '#17181b',
    fg2: '#555961',
    fg3: '#6c7078',
    acc: 'oklch(0.54 0.17 272)',
    'acc-fg': 'oklch(0.48 0.17 272)',
    'acc-bg': 'oklch(0.54 0.17 272 / 0.1)',
    'acc-on': '#ffffff',
    red: 'oklch(0.53 0.19 25)',
    'red-bg': 'oklch(0.6 0.19 25 / 0.1)',
    green: 'oklch(0.52 0.13 155)',
    'green-bg': 'oklch(0.6 0.13 155 / 0.12)',
    amber: 'oklch(0.52 0.12 70)',
    'amber-bg': 'oklch(0.78 0.13 80 / 0.2)',
    scrim: 'rgba(0, 0, 0, 0.45)',
    shadow: '0 16px 48px rgba(20, 20, 30, 0.16)',
  },
}

// FONTS are the font stacks. Onest is the UI face; JetBrains Mono is for a
// DevEUI, a payload, a URL, a login, a password, and code.
export const FONTS = {
  sans: "'Onest', system-ui, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, monospace",
}

// TEXT is the type scale: [font size, line height]. The body text is 13px.
export const TEXT = {
  // A chip.
  chip: ['11.5px', '1.4'],
  // A label, a column header, a caption.
  caption: ['12px', '1.45'],
  // A banner and an inline error block.
  note: ['12.5px', '1.45'],
  body: ['13px', '1.45'],
  // A page header and a section title.
  title: ['14px', '1.4'],
  // The title of the login page and of an empty state.
  display: ['20px', '1.3'],
} as const

// cssVariables returns the tokens as custom properties, one block per theme.
// The dark block also sits on :root, because dark is the default theme.
export function cssVariables(): string {
  return THEMES.map((theme) => {
    const vars = TOKEN_NAMES.map((name) => `--${name}:${TOKENS[theme][name]};`).join('')
    const selector = theme === 'dark' ? ':root,[data-theme="dark"]' : `[data-theme="${theme}"]`
    return `${selector}{${vars}color-scheme:${theme};}`
  }).join('\n')
}

// toHex returns a token color as #rrggbb, for code that needs a literal sRGB
// color: Vuetify's theme math. It takes #rrggbb and oklch(L C H) and drops an
// alpha.
export function toHex(color: string): string {
  if (/^#[0-9a-f]{6}$/i.test(color)) {
    return color.toLowerCase()
  }
  const m = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(color)
  if (!m) {
    throw new Error(`tokens: cannot convert ${color} to hex`)
  }
  const [r, g, b] = oklchToSRGB(Number(m[1]), Number(m[2]), Number(m[3]))
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

// oklchToSRGB converts an OKLCH color to 8-bit sRGB channels, clipped to the
// gamut. The matrices are from https://bottosson.github.io/posts/oklab/.
function oklchToSRGB(l: number, c: number, h: number): [number, number, number] {
  const rad = (h * Math.PI) / 180
  const a = c * Math.cos(rad)
  const b = c * Math.sin(rad)
  const l1 = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m1 = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s1 = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  const linear = [
    4.0767416621 * l1 - 3.3077115913 * m1 + 0.2309699292 * s1,
    -1.2684380046 * l1 + 2.6097574011 * m1 - 0.3413193965 * s1,
    -0.0041960863 * l1 - 0.7034186147 * m1 + 1.707614701 * s1,
  ]
  const [r, g, bl] = linear.map((x) => {
    const v = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055
    return Math.round(Math.min(1, Math.max(0, v)) * 255)
  })
  return [r!, g!, bl!]
}
