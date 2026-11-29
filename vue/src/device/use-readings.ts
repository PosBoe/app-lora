import { api } from '@/lib/api'
import type { Language } from '@/lib/i18n'

// PulseData mirrors pulsesResponse in device/reading_handler.go.
export interface PulseData {
  points: { at: string; pulse_count: number }[]
  days: { day: string; last: number; delta: number | null }[]
}

// Alarm mirrors alarmResponse in device/reading_handler.go.
export interface Alarm {
  id: number
  kind: string
  raised_at: string
  cleared_at: string | null
}

// PULSE_RANGES are the day ranges that the pulse route takes.
export const PULSE_RANGES = [7, 30, 90, 365] as const

export type PulseRange = (typeof PULSE_RANGES)[number]

export async function fetchPulses(deviceId: number, days: PulseRange): Promise<PulseData> {
  const { data } = await api.get<PulseData>(`/devices/${deviceId}/pulses`, { params: { days } })
  return data
}

export async function fetchAlarms(deviceId: number, page: number) {
  const { data } = await api.get<{ alarms: Alarm[]; total: number }>(
    `/devices/${deviceId}/alarms`,
    {
      params: { page },
    },
  )
  return data
}

// dayLabel writes a day as dd.mm. It takes a day "2026-11-25", which is a
// calendar day already, or an instant, which it reads in the Chisinau time
// zone.
export function dayLabel(dayOrIso: string, language: Language): string {
  const locale = language === 'ru' ? 'ru-MD' : 'ro-MD'
  const day = /^\d{4}-\d{2}-\d{2}$/.exec(dayOrIso)
  if (day) {
    const [y, m, d] = dayOrIso.split('-').map(Number)
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: '2-digit',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(y!, m! - 1, d!)))
  }
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    timeZone: 'Europe/Chisinau',
  }).format(new Date(dayOrIso))
}

// dayDate writes a calendar day "2026-11-25" as a full short date.
export function dayDate(day: string, language: Language): string {
  const [y, m, d] = day.split('-').map(Number)
  return new Intl.DateTimeFormat(language === 'ru' ? 'ru-MD' : 'ro-MD', {
    dateStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y!, m! - 1, d!)))
}

// DurationUnits are the unit words of formatDuration, in the UI language.
export interface DurationUnits {
  minutes: (n: number) => string
  hours: (n: number) => string
  days: (n: number) => string
}

// formatDuration writes the time between two instants with its two largest
// units: "2 d 11 h", "19 h 30 min", "35 min". An open interval ends now.
export function formatDuration(
  fromIso: string,
  toIso: string | null,
  units: DurationUnits,
  now = Date.now(),
): string {
  const ms = (toIso ? new Date(toIso).getTime() : now) - new Date(fromIso).getTime()
  const minutes = Math.max(0, Math.round(ms / 60_000))
  if (minutes < 60) {
    return units.minutes(minutes)
  }
  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    const rest = minutes % 60
    return rest ? `${units.hours(hours)} ${units.minutes(rest)}` : units.hours(hours)
  }
  const days = Math.floor(hours / 24)
  const restHours = hours % 24
  return restHours ? `${units.days(days)} ${units.hours(restHours)}` : units.days(days)
}
