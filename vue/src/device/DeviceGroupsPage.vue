<script setup lang="ts">
import DeviceGroupDialog from './DeviceGroupDialog.vue'
import { useDeviceGroups, type DeviceGroup } from './use-device-groups'

const { t } = useI18n()
const errorMessage = useErrorMessage()
const toast = useToast()
const { readOnly } = useAdminView()
const { groups, loading, error, reload, create, rename, remove } = useDeviceGroups()

// editing is the group the dialog renames, or undefined to create one.
const editing = shallowRef<DeviceGroup>()
const dialogOpen = shallowRef(false)
const saving = shallowRef(false)
const dialogError = shallowRef('')

function openDialog(g?: DeviceGroup) {
  editing.value = g
  dialogError.value = ''
  dialogOpen.value = true
}

async function submit(name: string) {
  saving.value = true
  dialogError.value = ''
  try {
    if (editing.value) {
      await rename(editing.value.id, name)
    } else {
      await create(name)
      toast.show(t('groups.created'))
    }
    dialogOpen.value = false
  } catch (err) {
    dialogError.value = errorMessage(err)
  } finally {
    saving.value = false
  }
}

const deleting = shallowRef<DeviceGroup>()
const deleteOpen = shallowRef(false)
const deleteBusy = shallowRef(false)
const deleteError = shallowRef('')

function askDelete(g: DeviceGroup) {
  deleting.value = g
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
    toast.show(t('groups.deleted'))
  } catch (err) {
    deleteError.value = errorMessage(err)
  } finally {
    deleteBusy.value = false
  }
}
</script>

<template>
  <div class="flex flex-col">
    <PageHeader :title="$t('groups.title')">
      <UiButton v-if="!readOnly" variant="primary" data-test="group-add" @click="openDialog()">
        {{ $t('groups.add') }}
      </UiButton>
    </PageHeader>

    <div v-if="error" class="flex items-center gap-3 px-5 py-4">
      <span class="text-red">{{ errorMessage(error) }}</span>
      <UiButton variant="ghost" size="sm" @click="reload">{{ $t('common.retry') }}</UiButton>
    </div>

    <PageEmpty
      v-else-if="!loading && !groups.length"
      :title="$t('groups.emptyTitle')"
      :text="$t('groups.empty')"
      data-test="groups-empty"
    >
      <UiButton v-if="!readOnly" variant="primary" size="lg" @click="openDialog()">
        {{ $t('groups.add') }}
      </UiButton>
    </PageEmpty>

    <UiTable v-else edge hover :row="40" data-test="groups-table">
      <thead>
        <tr>
          <th>{{ $t('groups.name') }}</th>
          <th class="text-right!">{{ $t('groups.devices') }}</th>
          <th class="w-[220px]" />
        </tr>
      </thead>
      <tbody>
        <tr v-for="g in groups" :key="g.id">
          <td>
            <router-link
              :to="{ name: 'Home', query: { group: g.id } }"
              class="font-medium text-fg!"
              data-test="group-row-name"
            >
              {{ g.name }}
            </router-link>
          </td>
          <td class="text-right tabular-nums text-fg2">{{ g.device_count }}</td>
          <td class="whitespace-nowrap text-right">
            <template v-if="!readOnly">
              <UiButton variant="ghost" size="sm" class="font-normal" @click="openDialog(g)">
                {{ $t('groups.rename') }}
              </UiButton>
              <UiButton
                variant="ghost"
                size="sm"
                danger
                class="font-normal"
                :data-test="`group-delete-${g.id}`"
                @click="askDelete(g)"
              >
                {{ $t('groups.delete') }}
              </UiButton>
            </template>
          </td>
        </tr>
      </tbody>
    </UiTable>

    <DeviceGroupDialog
      v-model="dialogOpen"
      :title="editing ? $t('groups.renameTitle') : $t('groups.createTitle')"
      :initial="editing?.name"
      :submit-text="editing ? undefined : $t('common.create')"
      :loading="saving"
      :error="dialogError"
      @submit="submit"
    />

    <ConfirmDialog
      v-model="deleteOpen"
      :title="deleting ? $t('groups.deleteTitle', { name: deleting.name }) : ''"
      :text="$t('groups.deleteConfirm')"
      :confirm-text="$t('groups.delete')"
      danger
      :loading="deleteBusy"
      :error="deleteError"
      @confirm="confirmDelete"
    />
  </div>
</template>
