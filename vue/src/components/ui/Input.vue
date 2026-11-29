<script setup lang="ts">
import type { InputAttrs } from '@/lib/dom'
import { FIELD_CONTEXT } from '@/lib/field'

defineOptions({ name: 'UiInput', inheritAttrs: false })

// UiInput is a text field. Attributes such as type, placeholder, autocomplete
// and data-test go to the <input>.
//
// - size: sm 28px (a filter row), md 32px (a form), lg 34px (the login form).
// - inset: the field sits in a dialog, so its ground is bg, not bg2.
// - error: a red border.
// - prefix: a fixed text before the value, such as +373.
const props = withDefaults(
  defineProps<
    {
      size?: 'sm' | 'md' | 'lg'
      inset?: boolean
      error?: boolean
      mono?: boolean
      prefix?: string
    } & /* @vue-ignore */ InputAttrs
  >(),
  { size: 'md', prefix: undefined },
)

const value = defineModel<string>({ default: '' })

const attrs = useAttrs()
const field = inject(FIELD_CONTEXT, undefined)

// describedBy names the error of the field, unless the caller names one.
const describedBy = computed(
  () => (attrs['aria-describedby'] as string | undefined) ?? field?.value.errorId,
)

const SIZES = { sm: 'h-7', md: 'h-8', lg: 'h-[34px]' }

const frame = computed(() => [
  'ui-field flex items-center w-full min-w-0 box-border overflow-hidden rounded-md border border-solid',
  SIZES[props.size],
  props.inset ? 'bg-bg' : 'bg-bg2',
  props.error ? 'border-red' : 'border-line2',
])
</script>

<template>
  <div :class="[frame, $attrs.class]">
    <span
      v-if="prefix"
      class="flex h-full items-center border-r border-r-solid border-line2 px-2.5 text-fg2 tabular-nums"
    >
      {{ prefix }}
    </span>
    <input
      v-bind="{ ...$attrs, class: undefined }"
      v-model="value"
      :aria-describedby="describedBy"
      :aria-invalid="error || undefined"
      class="h-full w-full min-w-0 border-none bg-transparent px-2.5 text-fg outline-none placeholder:text-fg3"
      :class="mono ? 'font-mono text-note' : 'font-sans text-body'"
    />
  </div>
</template>

<style scoped>
.ui-field:focus-within {
  border-color: var(--acc);
  box-shadow: 0 0 0 3px var(--acc-bg);
}

.ui-field.border-red:focus-within {
  border-color: var(--red);
}
</style>
