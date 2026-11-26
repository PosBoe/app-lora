<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

defineOptions({ name: 'UiButton' })

// UiButton is the one button of the app.
//
// - primary: the main action, filled with the accent.
// - secondary: a raised button on bg3.
// - outline: a quiet button with a border, such as Cancel in a dialog.
// - ghost: no ground until hover; `danger` turns its hover red.
// - danger: a filled red button, the action of a destructive dialog.
//
// Sizes: xs 20px (copy), sm 24px (a row action), md 28px (a page header),
// lg 30px (a dialog footer), xl 34px (the login form).
const props = withDefaults(
  defineProps<
    {
      variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
      size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
      type?: 'button' | 'submit'
      to?: RouteLocationRaw
      href?: string
      loading?: boolean
      disabled?: boolean
      danger?: boolean
      block?: boolean
    } & /* @vue-ignore */ HTMLAttributes
  >(),
  { variant: 'secondary', size: 'md', type: 'button', to: undefined, href: undefined },
)

const VARIANTS = {
  primary: 'bg-acc text-acc-on border-transparent font-medium hover:brightness-110',
  secondary: 'bg-bg3 text-fg border-line2 font-medium hover:border-fg3',
  outline: 'bg-transparent text-fg border-line2 hover:border-fg3',
  ghost: 'bg-transparent text-fg2 border-transparent hover:bg-bg3 hover:text-fg',
  danger: 'bg-red text-acc-on border-transparent font-medium hover:brightness-110',
}

const SIZES = {
  xs: 'h-5 px-1.5 text-[11px] rounded',
  sm: 'h-6 px-2 text-caption rounded-[5px]',
  md: 'h-7 px-[11px] text-body rounded-md',
  lg: 'h-[30px] px-3 text-body rounded-md',
  xl: 'h-[34px] px-3 text-body rounded-md',
}

const classes = computed(() => [
  'inline-flex items-center justify-center gap-1.5 border border-solid whitespace-nowrap',
  'flex-shrink-0 cursor-pointer select-none font-sans no-underline! transition-colors',
  'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-acc-bg',
  VARIANTS[props.variant],
  SIZES[props.size],
  props.variant === 'ghost' && props.danger ? 'hover:bg-red-bg! hover:text-red!' : '',
  props.block ? 'w-full' : '',
  props.disabled || props.loading ? 'pointer-events-none opacity-50' : '',
])
</script>

<template>
  <router-link v-if="to" :to="to" :class="classes"><slot /></router-link>
  <a v-else-if="href" :href="href" :class="classes"><slot /></a>
  <button
    v-else
    :type="type"
    :class="classes"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
  >
    <span v-if="loading" class="ui-spinner" aria-hidden="true" />
    <slot />
  </button>
</template>

<style scoped>
.ui-spinner {
  width: 11px;
  height: 11px;
  border: 1.5px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: ui-spin 0.7s linear infinite;
}

@keyframes ui-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
