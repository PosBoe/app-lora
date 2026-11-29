<script setup lang="ts">
defineOptions({ name: 'UiDialog', inheritAttrs: false })

// UiDialog is a modal window: a title, a body, and a footer whose buttons sit
// on the right. A click on the overlay and Esc close it. A persistent dialog,
// such as one that shows a secret one time, closes only from its own button.
// With `form`, the window is a <form> and emits `submit`.
const props = withDefaults(
  defineProps<{
    title?: string
    maxWidth?: number
    persistent?: boolean
    form?: boolean
    // divided draws a rule under the title and adds a close button.
    divided?: boolean
    // top is the distance from the top of the screen, in vh.
    top?: number
  }>(),
  { title: undefined, maxWidth: 420, top: 16 },
)

const open = defineModel<boolean>({ required: true })

const emit = defineEmits<{ submit: [] }>()

// The title names the dialog for a screen reader. v-dialog puts the
// attribute on the element with role="dialog".
const titleId = useId()
const labelAttrs = computed(() => {
  const attrs: Record<string, string> = {}
  if (props.title) {
    attrs['aria-labelledby'] = titleId
  }
  return attrs
})
</script>

<template>
  <v-dialog
    v-model="open"
    :max-width="maxWidth"
    :persistent="persistent"
    content-class="ui-dialog"
    v-bind="labelAttrs"
    :style="{ '--ui-dialog-top': `${top}vh` }"
  >
    <component
      :is="form ? 'form' : 'div'"
      class="box-border w-full rounded-xl border border-solid border-line2 bg-bg2 text-fg shadow-pop"
      v-bind="$attrs"
      @submit.prevent="emit('submit')"
    >
      <div
        v-if="title"
        class="flex items-center justify-between gap-3 px-[18px] text-title font-semibold"
        :class="divided ? 'border-b border-b-solid border-line py-3.5' : 'pb-3 pt-4'"
      >
        <span :id="titleId">{{ title }}</span>
        <button
          v-if="divided && !persistent"
          type="button"
          class="cursor-pointer border-none bg-transparent p-0 text-base leading-none text-fg3 hover:text-fg"
          :aria-label="$t('common.close')"
          @click="open = false"
        >
          ×
        </button>
      </div>
      <div class="flex flex-col gap-3 px-[18px] pb-[18px]" :class="divided ? 'pt-4' : ''">
        <slot />
      </div>
      <div
        v-if="$slots.actions"
        class="flex justify-end gap-2 border-t border-t-solid border-line px-[18px] py-3"
      >
        <slot name="actions" />
      </div>
    </component>
  </v-dialog>
</template>

<style>
/* The dialog sits near the top of the screen, not in the middle. */
.v-overlay__content.ui-dialog {
  align-self: flex-start;
  margin-top: var(--ui-dialog-top, 16vh);
  margin-bottom: 16px;
  max-height: calc(100% - var(--ui-dialog-top, 16vh) - 16px);
  overflow-y: auto;
}
</style>
