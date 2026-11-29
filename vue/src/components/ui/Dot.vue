<script setup lang="ts">
defineOptions({ name: 'UiDot' })

// UiDot is a 7px status dot: green is ok, red is an error, amber is a
// warning, muted is no data.
withDefaults(defineProps<{ tone?: 'green' | 'red' | 'amber' | 'muted' }>(), { tone: 'muted' })

const TONES = { green: 'bg-green', red: 'bg-red', amber: 'bg-amber', muted: 'bg-fg3' }
</script>

<template>
  <span class="inline-block h-[7px] w-[7px] flex-shrink-0 rounded-full" :class="TONES[tone]" />
</template>
