<script setup lang="ts">
// DeviceModelDialog asks for the vendor and the model name of a device model,
// to create one or to rename one. The parent runs the action on `submit`.
const props = defineProps<{
  title: string
  initial?: { vendor: string; model: string }
  submitText?: string
  loading?: boolean
  error?: string
}>()

const open = defineModel<boolean>({ required: true })

const emit = defineEmits<{ submit: [vendor: string, model: string] }>()

const vendor = shallowRef('')
const model = shallowRef('')

watch(
  open,
  (isOpen) => {
    if (isOpen) {
      vendor.value = props.initial?.vendor ?? ''
      model.value = props.initial?.model ?? ''
    }
  },
  { immediate: true },
)

function submit() {
  if (!props.loading) {
    emit('submit', vendor.value, model.value)
  }
}
</script>

<template>
  <UiDialog v-model="open" :title="title" form data-test="model-dialog" @submit="submit">
    <UiField :label="$t('models.vendor')">
      <UiInput
        v-model="vendor"
        inset
        :placeholder="$t('models.vendorExample')"
        autofocus
        data-test="model-vendor-input"
      />
    </UiField>
    <UiField :label="$t('models.model')">
      <UiInput
        v-model="model"
        inset
        :placeholder="$t('models.modelExample')"
        data-test="model-name-input"
      />
    </UiField>
    <p v-if="error" class="m-0 text-note text-red" data-test="model-error">{{ error }}</p>
    <template #actions>
      <UiButton variant="outline" size="lg" @click="open = false">
        {{ $t('common.cancel') }}
      </UiButton>
      <UiButton
        type="submit"
        variant="primary"
        size="lg"
        :loading="loading"
        :disabled="!vendor.trim() || !model.trim()"
        data-test="model-submit"
      >
        {{ submitText ?? $t('common.save') }}
      </UiButton>
    </template>
  </UiDialog>
</template>
