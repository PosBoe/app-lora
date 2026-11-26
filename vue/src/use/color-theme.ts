import { useTheme } from 'vuetify'

import { THEMES, type ThemeName } from '@/lib/tokens'

// COLOR_THEME_STORAGE_KEY is the localStorage key of the chosen theme. The
// script in index.html reads it too, before the first paint.
export const COLOR_THEME_STORAGE_KEY = 'lora.theme'

// DEFAULT_COLOR_THEME is the theme before the user picks one.
export const DEFAULT_COLOR_THEME: ThemeName = 'dark'

function isThemeName(value: unknown): value is ThemeName {
  return THEMES.includes(value as ThemeName)
}

// initialColorTheme returns the stored theme, else dark. It also sets the
// data-theme attribute of the page, so the first paint has the right colors.
export function initialColorTheme(): ThemeName {
  let stored: string | null = null
  try {
    stored = localStorage.getItem(COLOR_THEME_STORAGE_KEY)
  } catch {
    // Storage can be blocked; the default theme is then used.
  }
  const name = isThemeName(stored) ? stored : DEFAULT_COLOR_THEME
  document.documentElement.dataset.theme = name
  return name
}

// useColorTheme reads and sets the color theme. A change sets the data-theme
// attribute that the CSS variables key on, the Vuetify theme, and the stored
// choice. Call it in a component.
export function useColorTheme() {
  const vuetifyTheme = useTheme()

  const colorTheme = computed<ThemeName>(() =>
    isThemeName(vuetifyTheme.global.name.value)
      ? vuetifyTheme.global.name.value
      : DEFAULT_COLOR_THEME,
  )

  function setColorTheme(next: ThemeName) {
    vuetifyTheme.change(next)
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem(COLOR_THEME_STORAGE_KEY, next)
    } catch {
      // Storage can be blocked; the choice then lasts for this page only.
    }
  }

  function toggleColorTheme() {
    setColorTheme(colorTheme.value === 'dark' ? 'light' : 'dark')
  }

  return { colorTheme, setColorTheme, toggleColorTheme }
}
