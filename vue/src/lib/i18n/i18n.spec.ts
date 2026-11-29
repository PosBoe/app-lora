import { describe, expect, it } from 'vitest'

import { formatDateTime, messages, pickLanguage } from '@/lib/i18n'
import { createAppI18n } from '@/plugins/i18n'

// keys lists the dotted paths of every leaf message.
function keys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    typeof v === 'string' ? [prefix + k] : keys(v as object, `${prefix}${k}.`),
  )
}

describe('i18n', () => {
  it('has the same keys in every language', () => {
    expect(keys(messages.ru).sort()).toEqual(keys(messages.ro).sort())
  })

  it('picks the stored language first, then the browser, then Romanian', () => {
    expect(pickLanguage('ru', ['ro-RO'])).toBe('ru')
    expect(pickLanguage(null, ['en-US', 'ru-RU'])).toBe('ru')
    expect(pickLanguage('de', ['en-US'])).toBe('ro')
  })

  it('formats a time in the Chisinau time zone', () => {
    // 22:30 UTC is 00:30 the next day in Chisinau (UTC+2 in winter).
    expect(formatDateTime('2026-11-25T22:30:00Z', 'ro')).toContain('00:30')
  })
  it('picks the plural form of each language', () => {
    const ru = createAppI18n('ru').global
    expect([1, 3, 5, 21].map((n) => ru.t('import.rows', { n }, n))).toEqual([
      '1 строка',
      '3 строки',
      '5 строк',
      '21 строка',
    ])
    const ro = createAppI18n('ro').global
    expect([1, 2, 20].map((n) => ro.t('import.rows', { n }, n))).toEqual([
      '1 rând',
      '2 rânduri',
      '20 de rânduri',
    ])
  })
})
