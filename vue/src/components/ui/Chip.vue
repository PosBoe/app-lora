<script setup lang="ts">
defineOptions({ name: 'UiChip' })

// UiChip is a short status label. red is an alarm or an error, green is ok or
// new, amber is a warning or TTN, acc is an accent tag, neutral is a quiet
// state, outline has a border and no ground.
withDefaults(
  defineProps<{
    tone?: 'red' | 'green' | 'amber' | 'acc' | 'neutral' | 'outline'
    size?: 'sm' | 'md'
  }>(),
  { tone: 'neutral', size: 'md' },
)

const TONES = {
  red: 'bg-red-bg text-red',
  green: 'bg-green-bg text-green',
  amber: 'bg-amber-bg text-amber',
  acc: 'bg-acc-bg text-acc-fg',
  neutral: 'bg-bg3 text-fg2',
  outline: 'border border-solid border-line2 text-fg2 font-normal',
}
</script>

<template>
  <span
    class="inline-flex flex-shrink-0 items-center whitespace-nowrap box-border font-medium"
    :class="[
      TONES[tone],
      size === 'sm'
        ? 'h-[18px] rounded-[9px] px-1.5 text-[11px]'
        : 'h-5 rounded-[10px] px-[7px] text-chip',
    ]"
  >
    <slot />
  </span>
</template>
