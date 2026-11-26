<script setup lang="ts">
import { apiErrorCode } from '@/lib/api'

import DeviceGroupPicker from './DeviceGroupPicker.vue'
import DeviceModelPicker from './DeviceModelPicker.vue'
import {
  createDevice,
  displayDevEUI,
  findArchived,
  METER_TYPES,
  restoreDevice,
  updateDevice,
  type Device,
  type MeterType,
} from './use-devices'

// DeviceDialog adds a device, or edits `device` when it is set. It emits
// `saved` with the device that the user saved or restored.
// initialDevEui fills the DevEUI of a new device, for example from the
// unmatched warning.
const props = defineProps<{ device?: Device; initialDevEui?: string }>()

const open = defineModel<boolean>({ required: true })

const emit = defineEmits<{ saved: [device: Device | { id: number }] }>()

const { t } = useI18n()
const errorMessage = useErrorMessage()

const devEui = shallowRef('')
const name = shallowRef('')
const modelId = shallowRef<number | null>(null)
const meterType = shallowRef<MeterType | null>(null)
const address = shallowRef('')
const note = shallowRef('')
const groupIds = shallowRef<number[]>([])

const saving = shallowRef(false)
const error = shallowRef('')
// archivedDevEUI is set when the DevEUI belongs to an archived device, which
// the user can restore in place of adding a new one.
const archivedDevEUI = shallowRef('')

// The meter type is optional: '' is "not set".
const meterItems = computed(() => [
  { value: '' as const, label: '—' },
  ...METER_TYPES.map((v) => ({ value: v, label: t(`meterTypes.${v}`) })),
])

const meterValue = computed<MeterType | ''>({
  get: () => meterType.value ?? '',
  set: (v) => {
    meterType.value = v || null
  },
})

// devEuiBad marks the DevEUI field red after the server refused the DevEUI.
const devEuiBad = shallowRef(false)

watch(
  open,
  (isOpen) => {
    if (!isOpen) {
      return
    }
    const d = props.device
    devEui.value = displayDevEUI(d?.dev_eui ?? props.initialDevEui ?? '')
    name.value = d?.name ?? ''
    modelId.value = d?.device_model.id ?? null
    meterType.value = d?.meter_type ?? null
    address.value = d?.address ?? ''
    note.value = d?.note ?? ''
    groupIds.value = d?.groups.map((g) => g.id) ?? []
    error.value = ''
    archivedDevEUI.value = ''
    devEuiBad.value = false
  },
  { immediate: true },
)

async function submit() {
  if (saving.value || modelId.value === null) {
    return
  }
  saving.value = true
  error.value = ''
  archivedDevEUI.value = ''
  devEuiBad.value = false
  const input = {
    dev_eui: devEui.value,
    name: name.value,
    device_model_id: modelId.value,
    meter_type: meterType.value ?? ('' as const),
    address: address.value,
    note: note.value,
    group_ids: groupIds.value,
  }
  try {
    const saved = props.device
      ? await updateDevice(props.device.id, input)
      : await createDevice(input)
    open.value = false
    emit('saved', saved)
  } catch (err) {
    error.value = errorMessage(err)
    devEuiBad.value = apiErrorCode(err).startsWith('dev_eui')
    if (apiErrorCode(err) === 'dev_eui_archived') {
      archivedDevEUI.value = devEui.value
    }
  } finally {
    saving.value = false
  }
}

async function restoreArchived() {
  saving.value = true
  try {
    const archived = await findArchived(archivedDevEUI.value)
    if (!archived) {
      error.value = t('errors.not_found')
      return
    }
    await restoreDevice(archived.id)
    open.value = false
    emit('saved', archived)
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UiDialog
    v-model="open"
    :title="device ? $t('devices.editTitle') : $t('devices.addTitle')"
    :max-width="520"
    :top="10"
    divided
    form
    data-test="device-dialog"
    @submit="submit"
  >
    <UiField :label="$t('devices.devEui')" :hint="$t('devices.devEuiHint')">
      <UiInput
        v-model="devEui"
        inset
        mono
        class="uppercase-input"
        :error="devEuiBad"
        :placeholder="$t('devices.devEuiExample')"
        autofocus
        autocomplete="off"
        spellcheck="false"
        data-test="dev-eui-input"
      />
    </UiField>
    <UiField :label="$t('devices.name')">
      <UiInput
        v-model="name"
        inset
        :placeholder="$t('devices.nameExample')"
        data-test="device-name-input"
      />
    </UiField>
    <div class="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
      <DeviceModelPicker v-model="modelId" />
      <UiField :label="$t('devices.meterType')" tag="div">
        <UiSegmented
          v-model="meterValue"
          :options="meterItems"
          size="lg"
          test-prefix="meter-type"
          data-test="meter-type-select"
        />
      </UiField>
    </div>
    <UiField :label="$t('devices.address')">
      <UiInput
        v-model="address"
        inset
        :placeholder="$t('devices.addressExample')"
        data-test="address-input"
      />
    </UiField>
    <DeviceGroupPicker v-model="groupIds" />
    <UiField :label="$t('devices.note')">
      <UiTextarea v-model="note" inset data-test="note-input" />
    </UiField>
    <div
      v-if="error"
      class="flex items-center gap-3 rounded-md bg-red-bg px-[11px] py-2 text-note text-red"
    >
      <span class="min-w-0 flex-1" data-test="device-error">{{ error }}</span>
      <UiButton
        v-if="archivedDevEUI"
        size="sm"
        :loading="saving"
        data-test="device-restore-archived"
        @click="restoreArchived"
      >
        {{ $t('devices.restore') }}
      </UiButton>
    </div>
    <template #actions>
      <UiButton variant="outline" size="lg" @click="open = false">
        {{ $t('common.cancel') }}
      </UiButton>
      <UiButton
        type="submit"
        variant="primary"
        size="lg"
        :loading="saving"
        :disabled="!devEui.trim() || !name.trim() || modelId === null"
        data-test="device-submit"
      >
        {{ device ? $t('common.save') : $t('devices.add') }}
      </UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.uppercase-input :deep(input) {
  text-transform: uppercase;
}
</style>
