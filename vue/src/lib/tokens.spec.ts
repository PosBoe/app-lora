import { describe, expect, it } from 'vitest'

import { cssVariables, toHex, TOKEN_NAMES, TOKENS } from './tokens'

describe('tokens', () => {
  it('defines every token in every theme', () => {
    for (const theme of Object.values(TOKENS)) {
      expect(Object.keys(theme).sort()).toEqual([...TOKEN_NAMES].sort())
    }
  })

  it('writes one variable block per theme, dark on :root', () => {
    const css = cssVariables()
    expect(css).toContain(':root,[data-theme="dark"]{')
    expect(css).toContain('[data-theme="light"]{')
    expect(css).toContain(`--acc:${TOKENS.light.acc};`)
  })

  it('converts a token color to hex for Vuetify', () => {
    expect(toHex('#0D0E10')).toBe('#0d0e10')
    // Pure white and black in OKLCH.
    expect(toHex('oklch(1 0 0)')).toBe('#ffffff')
    expect(toHex('oklch(0 0 0)')).toBe('#000000')
    // sRGB red is oklch(0.628 0.2577 29.23).
    expect(toHex('oklch(0.628 0.2577 29.23)')).toBe('#ff0000')
    // The dark accent is a blue violet: blue is the strongest channel.
    const acc = toHex(TOKENS.dark.acc)
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(acc.slice(i, i + 2), 16))
    expect(b).toBeGreaterThan(Math.max(r!, g!))
  })
})
