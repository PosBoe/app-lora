<script setup lang="ts">
defineOptions({ name: 'PageBanner' })

// PageBanner is a full-width strip under the page header. acc asks the user
// to act (fill in the profile), neutral states a mode (an archived device),
// amber is the admin view over the whole app. The default slot holds the
// actions.
withDefaults(defineProps<{ tone?: 'acc' | 'neutral' | 'amber'; center?: boolean }>(), {
  tone: 'neutral',
})

const TONES = {
  acc: 'bg-acc-bg text-fg',
  neutral: 'bg-bg3 text-fg2',
  amber: 'bg-amber-bg text-amber',
}
</script>

<template>
  <div
    class="box-border flex min-h-9 flex-shrink-0 flex-wrap items-center gap-3 border-b border-b-solid border-line px-5 py-2 text-note"
    :class="[TONES[tone], center ? 'justify-center text-center' : '']"
    role="status"
  >
    <span :class="center ? '' : 'min-w-0 flex-1'"><slot name="text" /></span>
    <slot />
  </div>
</template>
