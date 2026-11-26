<script setup lang="ts">
defineOptions({ name: 'PageEmpty' })

// PageEmpty fills a page that has nothing to show yet: a dashed mark, a
// title, one line of text, and the actions in the slot. `compact` drops the
// mark, for a list whose filters match nothing.
defineProps<{ title: string; text: string; compact?: boolean }>()
</script>

<template>
  <div
    class="flex flex-col items-center justify-center gap-2 px-6 py-[60px] text-center"
    :class="compact ? '' : 'flex-1'"
  >
    <div
      v-if="!compact"
      class="mb-2 h-10 w-10 rounded-[10px] border border-dashed border-line2"
      aria-hidden="true"
    />
    <div :class="compact ? 'text-title font-medium' : 'text-[15px] font-medium'">{{ title }}</div>
    <div class="max-w-90 text-fg2">{{ text }}</div>
    <div v-if="$slots.default" class="mt-3 flex gap-2"><slot /></div>
  </div>
</template>
