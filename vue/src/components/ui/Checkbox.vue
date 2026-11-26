<script setup lang="ts">
defineOptions({ name: 'UiCheckbox' })

// UiCheckbox is a 14px box. A click toggles it and stops there, so a click
// on a table row checkbox does not open the row.
defineProps<{ label?: string }>()

const checked = defineModel<boolean>({ required: true })
</script>

<template>
  <button
    type="button"
    role="checkbox"
    :aria-checked="checked"
    :aria-label="label"
    class="flex h-3.5 w-3.5 flex-shrink-0 cursor-pointer items-center justify-center rounded border border-solid p-0 text-[10px] leading-none text-acc-on"
    :class="checked ? 'border-acc bg-acc' : 'border-line2 bg-transparent hover:border-fg3'"
    @click.stop="checked = !checked"
  >
    <span v-if="checked" aria-hidden="true">✓</span>
  </button>
</template>
