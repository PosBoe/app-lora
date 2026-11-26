<script setup lang="ts">
import type { LocationQuery } from 'vue-router'

import { formatDateTime } from '@/lib/i18n'

import DeviceBulkBar from './DeviceBulkBar.vue'
import DeviceDialog from './DeviceDialog.vue'
import DeviceGroupPickDialog from './DeviceGroupPickDialog.vue'
import UnmatchedWarning from './UnmatchedWarning.vue'
import { useDeviceGroups } from './use-device-groups'
import { useUnmatched } from './use-uplinks'
import { modelLabel, useDeviceModels } from './use-device-models'
import {
  archiveDevices,
  displayDevEUI,
  METER_TYPES,
  useDeviceList,
  type DeviceFilter,
  type MeterType,
} from './use-devices'

const PER_PAGE = 50

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const { language } = useLanguage()
const { readOnly } = useAdminView()
const toast = useToast()
const { unmatched } = useUnmatched()
const errorMessage = useErrorMessage()
const { devices, total, loading, error, load } = useDeviceList()
const { models } = useDeviceModels()
const { groups, create: createGroup, addDevices, removeDevices } = useDeviceGroups()

// The filter lives in the URL, so the back button and a shared link keep it.
function filterOf(query: LocationQuery): DeviceFilter {
  const text = (key: string) => (typeof query[key] === 'string' ? (query[key] as string) : '')
  const modelId = Number(text('model'))
  const groupId = Number(text('group'))
  const page = Number(text('page'))
  const meterType = text('type')
  return {
    q: text('q'),
    modelId: modelId > 0 ? modelId : null,
    groupId: groupId > 0 ? groupId : null,
    meterType: (METER_TYPES as string[]).includes(meterType) ? (meterType as MeterType) : null,
    archived: text('archived') === '1',
    page: page > 1 ? page : 1,
    perPage: PER_PAGE,
  }
}

const filter = computed(() => filterOf(route.query))

// setFilter writes a change to the URL. A change other than the page goes
// back to the first page.
function setFilter(change: Partial<DeviceFilter>) {
  const next = { ...filter.value, ...change }
  if (!('page' in change)) {
    next.page = 1
  }
  void router.replace({
    query: {
      q: next.q || undefined,
      model: next.modelId ?? undefined,
      group: next.groupId ?? undefined,
      type: next.meterType ?? undefined,
      archived: next.archived ? '1' : undefined,
      page: next.page > 1 ? next.page : undefined,
    },
  })
}

const search = shallowRef(filter.value.q)
const applySearch = useDebounceFn((q: string) => setFilter({ q }), 300)
watch(search, (q) => applySearch(q.trim()))

watch(filter, (f) => load(f), { immediate: true })

// A page past the end, for example after the last devices of the last page
// were archived, goes to the last page that has devices.
watch([devices, total], ([list, n]) => {
  if (!list.length && n > 0 && filter.value.page > 1) {
    setFilter({ page: Math.ceil(n / PER_PAGE) })
  }
})

// filterModel binds a filter pill to one field of the URL filter.
function filterModel<K extends 'modelId' | 'groupId' | 'meterType' | 'archived'>(key: K) {
  return computed<DeviceFilter[K]>({
    get: () => filter.value[key],
    set: (v) => setFilter({ [key]: v } as Partial<DeviceFilter>),
  })
}

const modelFilter = filterModel('modelId')
const groupFilter = filterModel('groupId')
const typeFilter = filterModel('meterType')
const archivedFilter = filterModel('archived')

const page = computed({
  get: () => filter.value.page,
  set: (p: number) => setFilter({ page: p }),
})

const modelItems = computed(() => models.value.map((m) => ({ value: m.id, label: modelLabel(m) })))
const groupItems = computed(() => groups.value.map((g) => ({ value: g.id, label: g.name })))
const meterItems = computed(() =>
  METER_TYPES.map((v) => ({ value: v, label: t(`meterTypes.${v}`) })),
)

const filtered = computed(
  () =>
    !!(
      filter.value.q ||
      filter.value.modelId ||
      filter.value.groupId ||
      filter.value.meterType ||
      filter.value.archived
    ),
)

function resetFilters() {
  search.value = ''
  void router.replace({ query: {} })
}

const numbers = computed(() => new Intl.NumberFormat(language.value === 'ru' ? 'ru-MD' : 'ro-MD'))

const filterGroupName = computed(
  () => groups.value.find((g) => g.id === filter.value.groupId)?.name,
)

//------------------------------------------------------------------------------

// A row opens its device on a click anywhere in it. The device name is a
// link, so the keyboard reaches each device with Tab and opens it with Enter.

// selectable is a list that offers the bulk actions: not the admin view and
// not the archive.
const selectable = computed(() => !readOnly.value && !filter.value.archived)

const selected = ref<number[]>([])
watch(filter, () => {
  selected.value = []
})

function isSelected(id: number) {
  return selected.value.includes(id)
}

function setSelected(id: number, on: boolean) {
  selected.value = on ? [...selected.value, id] : selected.value.filter((x) => x !== id)
}

const allSelected = computed(
  () => devices.value.length > 0 && devices.value.every((d) => isSelected(d.id)),
)

function setAll(on: boolean) {
  selected.value = on ? devices.value.map((d) => d.id) : []
}

function openDevice(id: number) {
  void router.push({ name: 'Device', params: { id } })
}

//------------------------------------------------------------------------------

const addOpen = shallowRef(false)
// addDevEui fills the DevEUI of the add dialog when it opens from the
// unmatched warning.
const addDevEui = shallowRef('')

function openAdd(devEui = '') {
  addDevEui.value = devEui
  addOpen.value = true
}

function onSaved(device: { id: number }) {
  void router.push({ name: 'Device', params: { id: device.id } })
}

//------------------------------------------------------------------------------

const groupOpen = shallowRef(false)
const groupBusy = shallowRef(false)
const groupError = shallowRef('')

function openGroup() {
  groupError.value = ''
  groupOpen.value = true
}

// changeGroup adds the selected devices to a group, or removes them from it
// when remove is true.
async function changeGroup(groupId: number, remove = false) {
  groupBusy.value = true
  groupError.value = ''
  const n = selected.value.length
  try {
    if (remove) {
      await removeDevices(groupId, selected.value)
    } else {
      await addDevices(groupId, selected.value)
    }
    const name = groups.value.find((g) => g.id === groupId)?.name ?? ''
    toast.show(t(remove ? 'devices.removedFrom' : 'devices.addedTo', { name, n }))
    groupOpen.value = false
    selected.value = []
    await load(filter.value)
  } catch (err) {
    groupError.value = errorMessage(err)
    if (remove) {
      toast.show(groupError.value)
    }
  } finally {
    groupBusy.value = false
  }
}

async function createAndAdd(name: string) {
  groupBusy.value = true
  groupError.value = ''
  try {
    const created = await createGroup(name)
    await changeGroup(created.id)
  } catch (err) {
    groupError.value = errorMessage(err)
  } finally {
    groupBusy.value = false
  }
}

const archiveOpen = shallowRef(false)
const archiving = shallowRef(false)
const archiveError = shallowRef('')

function askArchive() {
  archiveError.value = ''
  archiveOpen.value = true
}

async function confirmArchive() {
  archiving.value = true
  archiveError.value = ''
  try {
    await archiveDevices(selected.value)
    archiveOpen.value = false
    selected.value = []
    toast.show(t('devices.archived'))
    await load(filter.value)
  } catch (err) {
    archiveError.value = errorMessage(err)
  } finally {
    archiving.value = false
  }
}
</script>

<template>
  <div class="flex flex-[1_0_auto] flex-col">
    <PageHeader :title="$t('devices.title')" :count="numbers.format(total)">
      <template v-if="!readOnly">
        <UiButton :to="{ name: 'DeviceImport' }" data-test="device-import">
          {{ $t('import.open') }}
        </UiButton>
        <UiButton variant="primary" data-test="device-add" @click="openAdd()">
          {{ $t('devices.add') }}
        </UiButton>
      </template>
    </PageHeader>

    <UnmatchedWarning
      v-if="!filter.archived"
      :unmatched="unmatched"
      :read-only="readOnly"
      @add="openAdd"
    />

    <div v-if="error" class="flex items-center gap-3 px-5 py-4">
      <span class="text-red" data-test="devices-error">{{ errorMessage(error) }}</span>
      <UiButton variant="ghost" size="sm" @click="load(filter)">{{ $t('common.retry') }}</UiButton>
    </div>

    <PageEmpty
      v-else-if="!loading && total === 0 && !filtered"
      :title="$t('devices.emptyTitle')"
      :text="$t('devices.empty')"
      data-test="devices-empty"
    >
      <template v-if="!readOnly">
        <UiButton variant="primary" size="lg" @click="openAdd()">{{ $t('devices.add') }}</UiButton>
        <UiButton size="lg" :to="{ name: 'DeviceImport' }">{{ $t('import.open') }}</UiButton>
      </template>
    </PageEmpty>

    <template v-else>
      <div class="flex flex-wrap items-center gap-2 px-5 py-3">
        <UiInput
          v-model="search"
          size="sm"
          class="max-w-[340px] flex-[1_1_240px]"
          :placeholder="$t('devices.search')"
          data-test="device-search"
        />
        <UiFilterPill
          v-model="modelFilter"
          :label="$t('devices.model')"
          :options="modelItems"
          data-test="filter-model"
        />
        <UiFilterPill
          v-model="groupFilter"
          :label="$t('devices.group')"
          :options="groupItems"
          data-test="filter-group"
        />
        <UiFilterPill
          v-model="typeFilter"
          :label="$t('devices.meterType')"
          :options="meterItems"
          data-test="filter-type"
        />
        <UiFilterToggle
          v-model="archivedFilter"
          :label="$t('devices.archivedOnly')"
          data-test="filter-archived"
        />
        <UiButton
          v-if="filtered"
          variant="ghost"
          class="px-2! font-normal text-note! text-fg3!"
          data-test="filter-reset"
          @click="resetFilters"
        >
          {{ $t('devices.resetFilters') }}
        </UiButton>
      </div>

      <PageEmpty
        v-if="!loading && devices.length === 0"
        compact
        :title="$t('devices.noMatchTitle')"
        :text="$t('devices.noMatch')"
        data-test="devices-no-match"
      />

      <template v-else>
        <UiTable
          edge
          hover
          class="border-t border-t-solid border-line"
          :class="loading ? 'opacity-60' : ''"
          data-test="devices-table"
        >
          <thead>
            <tr>
              <th v-if="selectable" class="w-9 pr-0!">
                <UiCheckbox
                  :model-value="allSelected"
                  :label="$t('devices.selectAll')"
                  data-test="select-all"
                  @update:model-value="setAll"
                />
              </th>
              <th>{{ $t('devices.name') }}</th>
              <th>{{ $t('devices.alarms') }}</th>
              <th>{{ $t('devices.devEui') }}</th>
              <th>{{ $t('devices.model') }}</th>
              <th>{{ $t('devices.groups') }}</th>
              <th>{{ $t('devices.type') }}</th>
              <th>{{ $t('devices.address') }}</th>
              <th class="text-right!">{{ $t('devices.lastUplink') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="d in devices"
              :key="d.id"
              class="cursor-pointer"
              :class="isSelected(d.id) ? 'bg-acc-bg!' : ''"
              data-test="device-row"
              @click="openDevice(d.id)"
            >
              <td v-if="selectable" class="pr-0!">
                <UiCheckbox
                  :model-value="isSelected(d.id)"
                  :label="d.name"
                  data-test="row-select"
                  @update:model-value="(on: boolean) => setSelected(d.id, on)"
                />
              </td>
              <td class="whitespace-nowrap font-medium">
                <router-link
                  :to="{ name: 'Device', params: { id: d.id } }"
                  class="rounded-sm text-fg! hover:no-underline focus-visible:outline-2 focus-visible:outline-acc"
                  data-test="device-row-name"
                  @click.stop
                >
                  {{ d.name }}
                </router-link>
              </td>
              <td>
                <div class="flex gap-1">
                  <UiChip
                    v-for="kind in d.active_alarms"
                    :key="kind"
                    tone="red"
                    data-test="row-active-alarm"
                  >
                    {{ $t(`alarmKinds.${kind}`) }}
                  </UiChip>
                </div>
              </td>
              <td class="whitespace-nowrap font-mono text-caption text-fg2">
                {{ displayDevEUI(d.dev_eui) }}
              </td>
              <td class="whitespace-nowrap text-fg2">{{ modelLabel(d.device_model) }}</td>
              <td class="whitespace-nowrap text-fg2">
                {{ d.groups.map((g) => g.name).join(', ') }}
              </td>
              <td class="text-fg2">{{ d.meter_type ? $t(`meterTypes.${d.meter_type}`) : '' }}</td>
              <td class="whitespace-nowrap text-fg2">{{ d.address }}</td>
              <td class="whitespace-nowrap text-right text-fg3">
                {{ d.last_uplink_at ? formatDateTime(d.last_uplink_at, language) : '—' }}
              </td>
            </tr>
          </tbody>
        </UiTable>

        <UiPager
          v-model:page="page"
          :total="total"
          :per-page="PER_PAGE"
          spread
          :found="filtered"
          class="px-5 pb-20 pt-2.5"
        />
      </template>
    </template>

    <DeviceBulkBar
      v-if="selectable && selected.length"
      :count="selected.length"
      :group-name="filterGroupName"
      :busy="groupBusy"
      @group="openGroup"
      @ungroup="filter.groupId && changeGroup(filter.groupId, true)"
      @archive="askArchive"
      @clear="selected = []"
    />

    <DeviceDialog v-model="addOpen" :initial-dev-eui="addDevEui" @saved="onSaved" />

    <DeviceGroupPickDialog
      v-model="groupOpen"
      :groups="groups"
      :count="selected.length"
      :loading="groupBusy"
      :error="groupError"
      @pick="changeGroup"
      @create="createAndAdd"
    />

    <ConfirmDialog
      v-model="archiveOpen"
      :title="$t('devices.archiveManyTitle', { n: selected.length })"
      :text="$t('devices.archiveConfirm')"
      :confirm-text="$t('devices.archive')"
      danger
      :loading="archiving"
      :error="archiveError"
      @confirm="confirmArchive"
    />
  </div>
</template>
