<script setup lang="ts">
// ConfirmDialog asks the user to confirm one action. The parent opens it with
// v-model, runs the action on `confirm`, and closes it when the action ends.
// danger paints the action button red.
defineProps<{
  title: string
  text: string
  confirmText: string
  danger?: boolean
  loading?: boolean
  error?: string
}>()

const open = defineModel<boolean>({ required: true })

const emit = defineEmits<{ confirm: [] }>()
</script>

<template>
  <UiDialog v-model="open" :title="title" :top="18" data-test="confirm-dialog">
    <p class="m-0 text-fg2">{{ text }}</p>
    <p
      v-if="error"
      class="m-0 rounded-md bg-red-bg px-[11px] py-2 text-note text-red"
      data-test="confirm-error"
    >
      {{ error }}
    </p>
    <template #actions>
      <UiButton variant="outline" size="lg" @click="open = false">
        {{ $t('common.cancel') }}
      </UiButton>
      <UiButton
        :variant="danger ? 'danger' : 'primary'"
        size="lg"
        :loading="loading"
        data-test="confirm-submit"
        @click="emit('confirm')"
      >
        {{ confirmText }}
      </UiButton>
    </template>
  </UiDialog>
</template>
