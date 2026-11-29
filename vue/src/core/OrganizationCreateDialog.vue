<script setup lang="ts">
// OrganizationCreateDialog asks for the name of a new organization and the
// login of its user. The parent runs the create on `submit`.
const props = defineProps<{
  loading?: boolean
  error?: string
}>()

const open = defineModel<boolean>({ required: true })

const emit = defineEmits<{ submit: [name: string, login: string] }>()

const name = shallowRef('')
const login = shallowRef('')

watch(open, (isOpen) => {
  if (isOpen) {
    name.value = ''
    login.value = ''
  }
})

function submit() {
  if (!props.loading) {
    emit('submit', name.value, login.value)
  }
}
</script>

<template>
  <UiDialog
    v-model="open"
    :title="$t('organizations.createTitle')"
    form
    data-test="organization-create-dialog"
    @submit="submit"
  >
    <UiField :label="$t('organizations.name')">
      <UiInput v-model="name" inset autofocus data-test="organization-name-input" />
    </UiField>
    <UiField :label="$t('organizations.userLogin')" :hint="$t('organizations.loginHint')">
      <UiInput
        v-model="login"
        inset
        mono
        autocomplete="off"
        spellcheck="false"
        data-test="organization-login-input"
      />
    </UiField>
    <div
      v-if="error"
      class="rounded-md bg-red-bg px-[11px] py-2 text-note text-red"
      data-test="organization-create-error"
    >
      {{ error }}
    </div>
    <template #actions>
      <UiButton variant="outline" size="lg" @click="open = false">
        {{ $t('common.cancel') }}
      </UiButton>
      <UiButton
        type="submit"
        variant="primary"
        size="lg"
        :loading="loading"
        :disabled="!name.trim() || !login.trim()"
        data-test="organization-create-submit"
      >
        {{ $t('organizations.createSubmit') }}
      </UiButton>
    </template>
  </UiDialog>
</template>
