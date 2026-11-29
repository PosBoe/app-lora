<script setup lang="ts">
defineOptions({ name: 'UiCopyButton' })

// UiCopyButton copies a value and says so in a toast.
withDefaults(defineProps<{ value: string; size?: 'xs' | 'sm' }>(), { size: 'xs' })

const { t } = useI18n()
const toast = useToast()
const { copy } = useClipboard({ legacy: true })

async function onClick(value: string) {
  await copy(value)
  toast.show(t('common.copied'))
}
</script>

<template>
  <UiButton
    :variant="size === 'xs' ? 'outline' : 'secondary'"
    :size="size"
    class="font-normal"
    :class="size === 'xs' ? 'text-fg2! hover:text-fg!' : ''"
    @click.stop="onClick(value)"
  >
    {{ $t('common.copy') }}
  </UiButton>
</template>
