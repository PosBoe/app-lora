import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

import { createVuetify, type ThemeDefinition } from 'vuetify'
import { ro, ru } from 'vuetify/locale'

import { toHex, TOKENS, type ThemeName } from '@/lib/tokens'
import { initialColorTheme } from '@/use/color-theme'

// Vuetify draws only overlays here (dialog, menu, tooltip). Its theme math
// needs literal sRGB colors, so the tokens go through toHex.
function theme(name: ThemeName): ThemeDefinition {
  const t = TOKENS[name]
  return {
    dark: name === 'dark',
    colors: {
      background: toHex(t.bg),
      surface: toHex(t.bg2),
      primary: toHex(t.acc),
      success: toHex(t.green),
      warning: toHex(t.amber),
      error: toHex(t.red),
      info: toHex(t['acc-fg']),
    },
  }
}

export default createVuetify({
  // useLanguage keeps the current locale equal to the vue-i18n locale.
  locale: {
    locale: 'ro',
    fallback: 'ro',
    messages: { ro, ru },
  },
  theme: {
    // useColorTheme keeps the Vuetify theme equal to the data-theme
    // attribute.
    defaultTheme: initialColorTheme(),
    themes: {
      light: theme('light'),
      dark: theme('dark'),
    },
  },
})
