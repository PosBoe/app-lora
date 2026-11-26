<script setup lang="ts">
defineOptions({ name: 'UiFilterToggle' })

// UiFilterToggle is an on/off filter of a list, in the look of UiFilterPill.
defineProps<{ label: string }>()

const on = defineModel<boolean>({ required: true })
</script>

<template>
  <button
    type="button"
    class="box-border h-7 flex-shrink-0 cursor-pointer rounded-md border border-dashed border-line2 px-2.5 font-sans text-note"
    :class="on ? 'bg-acc-bg text-acc-fg' : 'bg-transparent text-fg2 hover:text-fg'"
    :aria-pressed="on"
    @click="on = !on"
  >
    {{ label }}
  </button>
</template>
