<script setup lang="ts">
import { FIELD_CONTEXT } from '@/lib/field'

defineOptions({ name: 'UiTextarea' })

// UiTextarea is a multi-line text field in the style of UiInput.
withDefaults(defineProps<{ inset?: boolean; rows?: number }>(), { rows: 2 })

const value = defineModel<string>({ default: '' })

const field = inject(FIELD_CONTEXT, undefined)
</script>

<template>
  <textarea
    v-model="value"
    :rows="rows"
    :aria-describedby="field?.errorId"
    class="ui-textarea box-border w-full resize-y rounded-md border border-solid border-line2 px-2.5 py-2 font-sans text-body text-fg outline-none placeholder:text-fg3"
    :class="inset ? 'bg-bg' : 'bg-bg2'"
  />
</template>

<style scoped>
.ui-textarea:focus {
  border-color: var(--acc);
  box-shadow: 0 0 0 3px var(--acc-bg);
}
</style>
