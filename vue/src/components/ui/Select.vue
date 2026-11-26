<script setup lang="ts" generic="T extends string | number | null">
import type { SelectHTMLAttributes } from 'vue'

import { FIELD_CONTEXT } from '@/lib/field'

defineOptions({ name: 'UiSelect', inheritAttrs: false })

// UiSelect is a native select in the style of UiInput. A placeholder adds a
// first option whose value is null.
const props = withDefaults(
  defineProps<
    {
      options: { value: T; label: string; disabled?: boolean }[]
      placeholder?: string
      size?: 'sm' | 'md'
      inset?: boolean
      error?: boolean
    } & /* @vue-ignore */ Omit<SelectHTMLAttributes, 'size'>
  >(),
  { size: 'md', placeholder: undefined },
)

const value = defineModel<T>({ required: true })

const field = inject(FIELD_CONTEXT, undefined)

// A native option value is a string, so the index finds the typed value.
const selectedIndex = computed(() => props.options.findIndex((o) => o.value === value.value))

function onChange(e: Event) {
  const index = Number((e.target as HTMLSelectElement).value)
  value.value = (index >= 0 ? props.options[index]!.value : null) as T
}
</script>

<template>
  <select
    v-bind="$attrs"
    :value="selectedIndex"
    :aria-describedby="field?.errorId"
    :aria-invalid="error || undefined"
    class="ui-select box-border min-w-0 cursor-pointer rounded-md border border-solid px-2 font-sans text-fg outline-none"
    :class="[
      size === 'sm' ? 'h-7 text-note' : 'h-8 text-body',
      inset ? 'bg-bg' : 'bg-bg2',
      error ? 'border-red' : 'border-line2',
    ]"
    @change="onChange"
  >
    <option v-if="placeholder !== undefined" :value="-1">{{ placeholder }}</option>
    <option v-for="(o, i) in options" :key="String(o.value)" :value="i" :disabled="o.disabled">
      {{ o.label }}
    </option>
  </select>
</template>

<style scoped>
.ui-select:focus {
  border-color: var(--acc);
  box-shadow: 0 0 0 3px var(--acc-bg);
}

.ui-select option {
  background: var(--bg2);
  color: var(--fg);
}
</style>
