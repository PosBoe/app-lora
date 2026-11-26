<script setup lang="ts" generic="T extends string | number">
defineOptions({ name: 'UiSegmented' })

// UiSegmented picks one of a few values: the language, a period, a meter
// type, a network server, an import filter. An option with a count shows it
// after the label.
//
// Sizes: sm 20px (the sidebar), md 24px (a toolbar), lg 32px (a dialog row).
//
// The keyboard follows the radio group pattern: Tab reaches the chosen
// option only, and the arrows, Home, and End choose another one.
const props = withDefaults(
  defineProps<{
    options: { value: T; label: string; count?: number }[]
    size?: 'sm' | 'md' | 'lg'
    // testPrefix makes the data-test of each option: `${testPrefix}-${value}`.
    testPrefix?: string
  }>(),
  { size: 'md', testPrefix: undefined },
)

const value = defineModel<T>({ required: true })

// tabStop is the option that Tab reaches: the chosen one, else the first.
const tabStop = computed(() => {
  const i = props.options.findIndex((o) => o.value === value.value)
  return i >= 0 ? i : 0
})

// STEPS maps a key to how it moves the choice: a step, or an end.
const STEPS: Record<string, number | 'first' | 'last'> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
  Home: 'first',
  End: 'last',
}

function onKeydown(e: KeyboardEvent) {
  const step = STEPS[e.key]
  const n = props.options.length
  if (step === undefined || n === 0) {
    return
  }
  e.preventDefault()
  let next: number
  if (step === 'first') {
    next = 0
  } else if (step === 'last') {
    next = n - 1
  } else {
    next = (tabStop.value + step + n) % n
  }
  value.value = props.options[next]!.value
  // A ref array in v-for keeps no order, so the DOM gives the button.
  const group = e.currentTarget as HTMLElement
  group.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus()
}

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
    @keydown="onKeydown"
  >
    <button
      v-for="(o, i) in options"
      :key="o.value"
      type="button"
      role="radio"
      :aria-checked="o.value === value"
      :tabindex="i === tabStop ? 0 : -1"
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
