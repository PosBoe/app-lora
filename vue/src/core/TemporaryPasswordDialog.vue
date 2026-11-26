<script setup lang="ts">
// TemporaryPasswordDialog shows a login and its temporary password one time,
// so the admin can copy them and send them to the user. It closes only from
// its button. reset is true after a password reset, false after a create.
defineProps<{
  login: string
  password: string
  reset?: boolean
}>()

const open = defineModel<boolean>({ required: true })
</script>

<template>
  <UiDialog
    v-model="open"
    :title="reset ? $t('temporaryPassword.resetTitle') : $t('temporaryPassword.createdTitle')"
    :top="18"
    persistent
    data-test="temporary-password-dialog"
  >
    <i18n-t keypath="temporaryPassword.intro" tag="p" scope="global" class="-mt-2 mb-0 text-fg2">
      <template #login>
        <b class="font-mono font-semibold text-fg" data-test="temporary-login">{{ login }}</b>
      </template>
    </i18n-t>
    <div
      class="flex items-center gap-2 rounded-md border border-solid border-line2 bg-bg px-3 py-2.5"
    >
      <span class="flex-1 font-mono text-[15px] tracking-[0.04em]" data-test="temporary-password">{{
        password
      }}</span>
      <UiCopyButton :value="password" size="sm" data-test="copy-password" />
    </div>
    <template #actions>
      <UiButton
        variant="primary"
        size="lg"
        class="px-3.5"
        data-test="temporary-close"
        @click="open = false"
      >
        {{ $t('temporaryPassword.done') }}
      </UiButton>
    </template>
  </UiDialog>
</template>
