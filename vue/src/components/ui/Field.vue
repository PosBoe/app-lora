<script setup lang="ts">
defineOptions({ name: 'UiField' })

// UiField puts a label over a control and an error under it. A hint follows
// the label in the quietest ink, after a dot.
defineProps<{
  label: string
  hint?: string
  error?: string
  // tag is 'div' when the control is not one labelable element, such as a
  // segmented control.
  tag?: 'label' | 'div'
}>()
</script>

<template>
  <component :is="tag ?? 'label'" class="flex min-w-0 flex-col gap-1.5">
    <span class="app-label">
      {{ label }}<span v-if="hint" class="text-fg3"> · {{ hint }}</span>
    </span>
    <slot />
    <span v-if="error" class="text-caption text-red" data-test="field-error">{{ error }}</span>
  </component>
</template>
