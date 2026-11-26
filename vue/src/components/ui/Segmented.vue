<script setup lang="ts" generic="T extends string | number">
defineOptions({ name: 'UiSegmented' })

// UiSegmented picks one of a few values: the language, a period, a meter
// type, a network server, an import filter. An option with a count shows it
// after the label.
//
// Sizes: sm 20px (the sidebar), md 24px (a toolbar), lg 32px (a dialog row).
withDefaults(
  defineProps<{
    options: { value: T; label: string; count?: number }[]
    size?: 'sm' | 'md' | 'lg'
    // testPrefix makes the data-test of each option: `${testPrefix}-${value}`.
    testPrefix?: string
  }>(),
  { size: 'md', testPrefix: undefined },
)

const value = defineModel<T>({ required: true })

const SIZES = {
  sm: 'h-5 px-[7px] text-chip',
  md: 'h-6 px-2.5 text-caption',
  lg: 'h-full px-3 text-note',
}
</script>

<template>
  <div
    class="inline-flex flex-shrink-0 gap-0.5 rounded-md bg-bg3 p-0.5 box-border"
    :class="size === 'lg' ? 'h-8' : ''"
    role="radiogroup"
  >
    <button
      v-for="o in options"
      :key="o.value"
      type="button"
      role="radio"
      :aria-checked="o.value === value"
      class="cursor-pointer whitespace-nowrap rounded border-none font-sans font-medium"
      :class="[
        SIZES[size],
        o.value === value
          ? 'bg-bg text-fg shadow-[0_1px_2px_rgba(0,0,0,0.2)]'
          : 'bg-transparent text-fg3 hover:text-fg2',
      ]"
      :data-test="testPrefix ? `${testPrefix}-${o.value}` : undefined"
      @click="value = o.value"
    >
      {{ o.label }}<span v-if="o.count !== undefined" class="ml-1 opacity-60">{{ o.count }}</span>
    </button>
  </div>
</template>
