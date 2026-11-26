<script setup lang="ts">
import DeviceModelDialog from './DeviceModelDialog.vue'
import { modelLabel, useDeviceModels, type DeviceModel } from './use-device-models'

const { t } = useI18n()
const errorMessage = useErrorMessage()
const toast = useToast()
const { readOnly } = useAdminView()
const { models, loading, error, reload, create, rename, remove } = useDeviceModels()

// editing is the model the dialog renames, or undefined to create one.
const editing = shallowRef<DeviceModel>()
const dialogOpen = shallowRef(false)
const saving = shallowRef(false)
const dialogError = shallowRef('')

function openDialog(m?: DeviceModel) {
  editing.value = m
  dialogError.value = ''
  dialogOpen.value = true
}

async function submit(vendor: string, model: string) {
  saving.value = true
  dialogError.value = ''
  try {
    if (editing.value) {
      await rename(editing.value.id, vendor, model)
    } else {
      await create(vendor, model)
      toast.show(t('models.created'))
    }
    dialogOpen.value = false
  } catch (err) {
    dialogError.value = errorMessage(err)
  } finally {
    saving.value = false
  }
}

const deleting = shallowRef<DeviceModel>()
const deleteOpen = shallowRef(false)
const deleteBusy = shallowRef(false)
const deleteError = shallowRef('')

function askDelete(m: DeviceModel) {
  deleting.value = m
  deleteError.value = ''
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deleting.value) {
    return
  }
  deleteBusy.value = true
  deleteError.value = ''
  try {
    await remove(deleting.value.id)
    deleteOpen.value = false
    toast.show(t('models.deleted'))
  } catch (err) {
    deleteError.value = errorMessage(err)
  } finally {
    deleteBusy.value = false
  }
}
</script>

<template>
  <div class="flex flex-col">
    <PageHeader :title="$t('models.title')">
      <UiButton v-if="!readOnly" variant="primary" data-test="model-add" @click="openDialog()">
        {{ $t('models.add') }}
      </UiButton>
    </PageHeader>

    <div v-if="error" class="flex items-center gap-3 px-5 py-4">
      <span class="text-red">{{ errorMessage(error) }}</span>
      <UiButton variant="ghost" size="sm" @click="reload">{{ $t('common.retry') }}</UiButton>
    </div>

    <PageEmpty
      v-else-if="!loading && !models.length"
      :title="$t('models.emptyTitle')"
      :text="$t('models.empty')"
      data-test="models-empty"
    >
      <UiButton v-if="!readOnly" variant="primary" size="lg" @click="openDialog()">
        {{ $t('models.add') }}
      </UiButton>
    </PageEmpty>

    <template v-else>
      <UiTable edge hover :row="40" data-test="models-table">
        <thead>
          <tr>
            <th>{{ $t('models.vendor') }}</th>
            <th>{{ $t('models.model') }}</th>
            <th class="text-right!">{{ $t('models.devices') }}</th>
            <th class="w-[220px]" />
          </tr>
        </thead>
        <tbody>
          <tr v-for="m in models" :key="m.id">
            <td class="text-fg2">{{ m.vendor }}</td>
            <td class="font-medium">{{ m.model }}</td>
            <td class="text-right tabular-nums text-fg2">{{ m.device_count }}</td>
            <td class="whitespace-nowrap text-right">
              <template v-if="!readOnly">
                <UiButton variant="ghost" size="sm" class="font-normal" @click="openDialog(m)">
                  {{ $t('models.rename') }}
                </UiButton>
                <span
                  v-if="m.device_count > 0"
                  :title="$t('models.inUse')"
                  class="inline-block cursor-not-allowed"
                >
                  <UiButton
                    variant="ghost"
                    size="sm"
                    class="font-normal"
                    disabled
                    :data-test="`model-delete-${m.id}`"
                  >
                    {{ $t('models.delete') }}
                  </UiButton>
                </span>
                <UiButton
                  v-else
                  variant="ghost"
                  size="sm"
                  danger
                  class="font-normal"
                  :data-test="`model-delete-${m.id}`"
                  @click="askDelete(m)"
                >
                  {{ $t('models.delete') }}
                </UiButton>
              </template>
            </td>
          </tr>
        </tbody>
      </UiTable>
      <div class="px-5 py-3 text-caption text-fg3">{{ $t('models.deleteRule') }}</div>
    </template>

    <DeviceModelDialog
      v-model="dialogOpen"
      :title="editing ? $t('models.renameTitle') : $t('models.createTitle')"
      :initial="editing"
      :submit-text="editing ? undefined : $t('common.create')"
      :loading="saving"
      :error="dialogError"
      @submit="submit"
    />

    <ConfirmDialog
      v-model="deleteOpen"
      :title="deleting ? $t('models.deleteTitle', { name: modelLabel(deleting) }) : ''"
      :text="$t('models.deleteConfirm')"
      :confirm-text="$t('models.delete')"
      danger
      :loading="deleteBusy"
      :error="deleteError"
      @confirm="confirmDelete"
    />
  </div>
</template>
