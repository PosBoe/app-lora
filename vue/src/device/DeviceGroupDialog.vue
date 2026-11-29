<script setup lang="ts">
// DeviceGroupDialog asks for the name of a device group, to create one or to
// rename one. The parent runs the action on `submit`.
const props = defineProps<{
  title: string
  initial?: string
  submitText?: string
  loading?: boolean
  error?: string
}>()

const open = defineModel<boolean>({ required: true })

const emit = defineEmits<{ submit: [name: string] }>()

const name = shallowRef('')

watch(
  open,
  (isOpen) => {
    if (isOpen) {
      name.value = props.initial ?? ''
    }
  },
  { immediate: true },
)

function submit() {
  if (!props.loading) {
    emit('submit', name.value)
  }
}
</script>

<template>
  <UiDialog v-model="open" :title="title" form data-test="group-dialog" @submit="submit">
    <UiField :label="$t('groups.name')">
      <UiInput
        v-model="name"
        inset
        :placeholder="$t('groups.nameExample')"
        autofocus
        data-test="group-name-input"
      />
    </UiField>
    <p v-if="error" class="m-0 text-note text-red" data-test="group-error">{{ error }}</p>
    <template #actions>
      <UiButton variant="outline" size="lg" @click="open = false">
        {{ $t('common.cancel') }}
      </UiButton>
      <UiButton
        type="submit"
        variant="primary"
        size="lg"
        :loading="loading"
        :disabled="!name.trim()"
        data-test="group-submit"
      >
        {{ submitText ?? $t('common.save') }}
      </UiButton>
    </template>
  </UiDialog>
</template>
