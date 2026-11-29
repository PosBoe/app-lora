<script setup lang="ts">
import type { Language } from '@/lib/i18n'

import { dayLabel } from './use-readings'

// PulseLineChart draws the reported pulse count of a device over time as a
// line with a filled area, in a card with the latest count. The x axis is
// time, from the first point to the last.
const props = defineProps<{
  points: { at: string; pulse_count: number }[]
  language: Language
}>()

// The drawing box. The SVG stretches it to the card width.
const W = 600
const H = 150

const numbers = computed(() => new Intl.NumberFormat(props.language === 'ru' ? 'ru-MD' : 'ro-MD'))

const shape = computed(() => {
  const pts = props.points.map((p) => ({ x: new Date(p.at).getTime(), y: p.pulse_count }))
  const x0 = pts[0]?.x ?? 0
  const x1 = pts.at(-1)?.x ?? 0
  const ys = pts.map((p) => p.y)
  const min = Math.min(...ys)
  const max = Math.max(...ys)
  const sx = (x: number) => (x1 > x0 ? ((x - x0) / (x1 - x0)) * W : W / 2)
  const sy = (y: number) => (max > min ? H - 4 - ((y - min) / (max - min)) * (H - 10) : H / 2)
  const line = pts.map((p) => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ')
  const first = line.split(' ')[0]?.split(',')[0] ?? '0'
  const last = line.split(' ').at(-1)?.split(',')[0] ?? String(W)
  return { line, area: `${first},${H} ${line} ${last},${H}`, min, max }
})

const from = computed(() => (props.points[0] ? dayLabel(props.points[0].at, props.language) : ''))
const to = computed(() => {
  const p = props.points.at(-1)
  return p ? dayLabel(p.at, props.language) : ''
})
</script>

<template>
  <div
    class="min-w-0 rounded-lg border border-solid border-line px-4 py-3.5"
    data-test="pulse-line-chart"
  >
    <div class="flex items-baseline justify-between gap-2">
      <span class="text-caption text-fg3">{{ $t('pulses.reported') }}</span>
      <span class="text-base font-semibold tabular-nums">{{ numbers.format(shape.max) }}</span>
    </div>
    <svg
      :viewBox="`0 0 ${W} ${H}`"
      preserveAspectRatio="none"
      class="mt-3 block h-[150px] w-full overflow-visible"
      role="img"
      :aria-label="$t('pulses.reported')"
    >
      <polygon :points="shape.area" class="fill-acc-bg" />
      <polyline
        :points="shape.line"
        class="fill-none stroke-acc"
        stroke-width="1.5"
        vector-effect="non-scaling-stroke"
      />
    </svg>
    <div class="mt-1.5 flex justify-between text-chip text-fg3">
      <span>{{ from }}</span>
      <span>{{ $t('pulses.from', { n: numbers.format(shape.min) }) }}</span>
      <span>{{ to }}</span>
    </div>
  </div>
</template>
