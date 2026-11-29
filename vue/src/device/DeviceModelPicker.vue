<script setup lang="ts">
import DeviceModelDialog from './DeviceModelDialog.vue'
import { modelLabel, useDeviceModels } from './use-device-models'

// DeviceModelPicker selects a device model of the organization, and creates a
// new one in place when the list has none that fits.
const selected = defineModel<number | null>({ required: true })

const { t } = useI18n()
const errorMessage = useErrorMessage()
const { models, create } = useDeviceModels()

const items = computed(() => models.value.map((m) => ({ value: m.id, label: modelLabel(m) })))

const createOpen = shallowRef(false)
const creating = shallowRef(false)
const createError = shallowRef('')

function openCreate() {
  createError.value = ''
  createOpen.value = true
}

async function submitCreate(vendor: string, model: string) {
  creating.value = true
  createError.value = ''
  try {
    const created = await create(vendor, model)
    selected.value = created.id
    createOpen.value = false
  } catch (err) {
    createError.value = errorMessage(err)
  } finally {
    creating.value = false
  }
}
</script>

<template>
  <div class="flex min-w-0 flex-col gap-1.5">
    <div class="flex items-center justify-between gap-2">
      <span class="app-label">{{ t('devices.model') }}</span>
      <button
        type="button"
        class="cursor-pointer border-none bg-transparent p-0 font-sans text-caption text-acc-fg hover:underline"
        data-test="model-new"
        @click="openCreate"
      >
        {{ t('models.add') }}
      </button>
    </div>
    <UiSelect
      v-model="selected"
      :options="items"
      :placeholder="items.length ? t('devices.pickModel') : t('models.empty')"
      inset
      :aria-label="t('devices.model')"
      data-test="model-select"
    />

    <DeviceModelDialog
      v-model="createOpen"
      :title="t('models.createTitle')"
      :loading="creating"
      :error="createError"
      @submit="submitCreate"
    />
  </div>
</template>
