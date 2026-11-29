import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { COLOR_THEME_STORAGE_KEY, initialColorTheme } from './color-theme'

describe('initialColorTheme', () => {
  afterEach(() => {
    localStorage.clear()
    delete document.documentElement.dataset.theme
  })

  it('starts dark and marks the page', () => {
    expect(initialColorTheme()).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('keeps the stored choice and ignores an unknown one', () => {
    localStorage.setItem(COLOR_THEME_STORAGE_KEY, 'light')
    expect(initialColorTheme()).toBe('light')
    localStorage.setItem(COLOR_THEME_STORAGE_KEY, 'sepia')
    expect(initialColorTheme()).toBe('dark')
  })

  it('shares its storage key with the pre-paint script of index.html', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8')
    expect(html).toContain(`localStorage.getItem('${COLOR_THEME_STORAGE_KEY}')`)
  })
})
