<script setup lang="ts">
import type { Language } from '@/lib/i18n'

import { dayLabel } from './use-readings'

// DailyPulseChart draws the pulses of each day as columns, in a card with the
// sum of the period. A column's tooltip is "day: pulses". A day with no delta
// (the first day of a device) has no column.
const props = defineProps<{
  days: { day: string; delta: number | null }[]
  language: Language
}>()

const numbers = computed(() => new Intl.NumberFormat(props.language === 'ru' ? 'ru-MD' : 'ro-MD'))

const maxDelta = computed(() => Math.max(0, ...props.days.map((d) => d.delta ?? 0)))
const sum = computed(() => props.days.reduce((a, d) => a + (d.delta ?? 0), 0))

const bars = computed(() =>
  props.days.map((d) => {
    const label = dayLabel(d.day, props.language)
    return {
      key: d.day,
      height:
        d.delta === null || maxDelta.value === 0
          ? 0
          : Math.max(2, (d.delta / maxDelta.value) * 100),
      title: d.delta === null ? `${label}: —` : `${label}: ${numbers.value.format(d.delta)}`,
    }
  }),
)

const from = computed(() => (props.days[0] ? dayLabel(props.days[0].day, props.language) : ''))
const to = computed(() => {
  const d = props.days.at(-1)
  return d ? dayLabel(d.day, props.language) : ''
})
</script>

<template>
  <div
    class="min-w-0 rounded-lg border border-solid border-line px-4 py-3.5"
    data-test="daily-pulse-chart"
  >
    <div class="flex items-baseline justify-between gap-2">
      <span class="text-caption text-fg3">{{ $t('pulses.perDay') }}</span>
      <span class="text-base font-semibold tabular-nums">
        {{ numbers.format(sum) }}
        <span class="text-caption font-normal text-fg3">{{ $t('pulses.inPeriod') }}</span>
      </span>
    </div>
    <div
      class="mt-3 flex h-[150px] items-end"
      :class="days.length > 90 ? 'gap-0' : 'gap-0.5'"
      role="img"
      :aria-label="$t('pulses.perDay')"
    >
      <div
        v-for="b in bars"
        :key="b.key"
        :title="b.title"
        class="flex h-full min-w-0 flex-1 items-end"
        data-test="daily-bar"
      >
        <div
          class="w-full rounded-t-[2px] bg-acc opacity-85 hover:opacity-100"
          :style="{ height: `${b.height}%` }"
        />
      </div>
    </div>
    <div class="mt-1.5 flex justify-between text-chip text-fg3">
      <span>{{ from }}</span>
      <span>{{ $t('pulses.max', { n: numbers.format(maxDelta) }) }}</span>
      <span>{{ to }}</span>
    </div>
  </div>
</template>
