import { createI18n } from 'vue-i18n'

import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  messages,
  pickLanguage,
  type Messages,
} from '@/lib/i18n'

// createAppI18n builds the vue-i18n instance. The first language is the one
// the user chose before, else the browser language, else Romanian.
export function createAppI18n(language = initialLanguage()) {
  return createI18n<[Messages], 'ro' | 'ru'>({
    legacy: false,
    locale: language,
    fallbackLocale: DEFAULT_LANGUAGE,
    messages,
    pluralRules: { ro: pluralIndex('ro'), ru: pluralIndex('ru') },
  })
}

// PLURAL_FORMS orders the forms of a plural message: one | few | many. The
// "other" form of Russian takes the many form.
const PLURAL_FORMS: Record<string, number> = { one: 0, few: 1, many: 2, other: 2 }

// pluralIndex picks the form of a plural message for a number, by the CLDR
// rules of the language.
export function pluralIndex(language: 'ro' | 'ru') {
  const rules = new Intl.PluralRules(language)
  return (n: number, forms: number) => Math.min(forms - 1, PLURAL_FORMS[rules.select(n)] ?? 0)
}

function initialLanguage() {
  let stored: string | null = null
  try {
    stored = localStorage.getItem(LANGUAGE_STORAGE_KEY)
  } catch {
    // Storage can be blocked; the browser language is then used.
  }
  return pickLanguage(stored, navigator.languages ?? [])
}
