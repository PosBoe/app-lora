<script setup lang="ts" generic="T extends string | number">
defineOptions({ name: 'UiFilterPill', inheritAttrs: false })

// UiFilterPill is one filter of a list that picks one value, drawn with a
// dashed border. null is "all", and the label names it. A set filter has the
// accent tint. UiFilterToggle is the on/off filter in the same look.
const props = defineProps<{
  label: string
  options: { value: T; label: string }[]
}>()

const value = defineModel<T | null>({ required: true })

const selectedIndex = computed(() => props.options.findIndex((o) => o.value === value.value))

function onChange(e: Event) {
  const index = Number((e.target as HTMLSelectElement).value)
  value.value = index >= 0 ? props.options[index]!.value : null
}
</script>

<template>
  <select
    v-bind="$attrs"
    :value="selectedIndex"
    :aria-label="label"
    class="ui-pill box-border h-7 max-w-56 flex-shrink-0 cursor-pointer rounded-md border border-dashed border-line2 px-2 font-sans text-note outline-none"
    :class="value !== null ? 'bg-acc-bg text-acc-fg' : 'bg-transparent text-fg2 hover:text-fg'"
    @change="onChange"
  >
    <option :value="-1">{{ label }}</option>
    <option v-for="(o, i) in options" :key="String(o.value)" :value="i">{{ o.label }}</option>
  </select>
</template>

<style scoped>
.ui-pill option {
  background: var(--bg2);
  color: var(--fg);
}
</style>
