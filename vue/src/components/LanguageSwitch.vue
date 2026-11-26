<script setup lang="ts">
import { LANGUAGES, type Language } from '@/lib/i18n'

// LanguageSwitch picks the UI language: RO or RU. sm fits the sidebar, md the
// login page.
withDefaults(defineProps<{ size?: 'sm' | 'md' }>(), { size: 'sm' })

const { language, setLanguage } = useLanguage()

const options = LANGUAGES.map((l) => ({ value: l, label: l.toUpperCase() }))

const value = computed<Language>({
  get: () => language.value,
  set: (next) => setLanguage(next),
})
</script>

<template>
  <UiSegmented
    v-model="value"
    :options="options"
    :size="size"
    test-prefix="language"
    data-test="language-switch"
  />
</template>
