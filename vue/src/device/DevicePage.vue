<script setup lang="ts">
import { formatDateTime } from '@/lib/i18n'
import { newSequence } from '@/lib/sequence'

import DailyPulseChart from './DailyPulseChart.vue'
import DeviceDialog from './DeviceDialog.vue'
import PulseLineChart from './PulseLineChart.vue'
import {
  dayDate,
  fetchAlarms,
  fetchPulses,
  formatDuration,
  PULSE_RANGES,
  type Alarm,
  type PulseData,
  type PulseRange,
} from './use-readings'
import { displayPayload, UPLINKS_PER_PAGE, useDeviceUplinks } from './use-uplinks'
import { modelLabel } from './use-device-models'
import {
  archiveDevice,
  displayDevEUI,
  fetchDevice,
  restoreDevice,
  type Device,
} from './use-devices'

const route = useRoute()
const { t } = useI18n()
const { language } = useLanguage()
const { readOnly } = useAdminView()
const toast = useToast()
const errorMessage = useErrorMessage()

const device = shallowRef<Device>()
const loading = shallowRef(false)
const error = shallowRef<unknown>()

const id = computed(() => Number(route.params.id))

// Each loader numbers its requests: after a switch to another device, a
// slow answer for the previous one is dropped.
const deviceSeq = newSequence()
const pulsesSeq = newSequence()
const alarmsSeq = newSequence()

async function reload() {
  const isLatest = deviceSeq.next()
  loading.value = true
  error.value = undefined
  try {
    const next = await fetchDevice(id.value)
    if (isLatest()) {
      device.value = next
    }
  } catch (err) {
    if (isLatest()) {
      error.value = err
    }
  } finally {
    if (isLatest()) {
      loading.value = false
    }
  }
}

const {
  uplinks,
  total: uplinkTotal,
  loading: uplinksLoading,
  error: uplinksError,
  load: loadUplinks,
} = useDeviceUplinks()
const uplinkPage = shallowRef(1)

watch([id, uplinkPage], ([deviceId, page]) => loadUplinks(deviceId, page), { immediate: true })

const editOpen = shallowRef(false)
const busy = shallowRef(false)
const actionError = shallowRef('')
const archiveOpen = shallowRef(false)

async function setArchived(archived: boolean) {
  busy.value = true
  actionError.value = ''
  try {
    if (archived) {
      await archiveDevice(id.value)
    } else {
      await restoreDevice(id.value)
    }
    archiveOpen.value = false
    toast.show(archived ? t('devices.archived') : t('devices.restored'))
    await reload()
  } catch (err) {
    actionError.value = errorMessage(err)
  } finally {
    busy.value = false
  }
}

function onSaved() {
  toast.show(t('devices.saved'))
  void reload()
}

//------------------------------------------------------------------------------

const range = shallowRef<PulseRange>(30)
const rangeItems = computed(() =>
  PULSE_RANGES.map((r) => ({ value: r, label: t('pulses.range', { n: r }) })),
)
const pulses = shallowRef<PulseData>()
const pulsesError = shallowRef<unknown>()

async function loadPulses() {
  const isLatest = pulsesSeq.next()
  pulsesError.value = undefined
  try {
    const next = await fetchPulses(id.value, range.value)
    if (isLatest()) {
      pulses.value = next
    }
  } catch (err) {
    if (isLatest()) {
      pulsesError.value = err
    }
  }
}

const alarms = shallowRef<Alarm[]>([])
const alarmTotal = shallowRef(0)
const alarmPage = shallowRef(1)

async function loadAlarms() {
  const isLatest = alarmsSeq.next()
  try {
    const data = await fetchAlarms(id.value, alarmPage.value)
    if (isLatest()) {
      alarms.value = data.alarms
      alarmTotal.value = data.total
    }
  } catch {
    if (isLatest()) {
      alarms.value = []
    }
  }
}

// The readings load when the device has a decoder; they change with the
// range, the page, and the device.
watch(
  [() => device.value?.device_model.has_decoder, id, range],
  ([hasDecoder]) => hasDecoder && loadPulses(),
  { immediate: true },
)
watch(
  [() => device.value?.device_model.has_decoder, id, alarmPage],
  ([hasDecoder]) => hasDecoder && loadAlarms(),
  { immediate: true },
)

// Another device starts from its own first page, with nothing of the
// previous device on screen.
watch(
  id,
  (next, prev) => {
    if (prev !== undefined) {
      device.value = undefined
      pulses.value = undefined
      alarms.value = []
      alarmTotal.value = 0
      uplinkPage.value = 1
      alarmPage.value = 1
    }
    void reload()
  },
  { immediate: true },
)

// dailyRows lists the days newest first for the table.
const dailyRows = computed(() => [...(pulses.value?.days ?? [])].reverse())

const numbers = computed(() => new Intl.NumberFormat(language.value === 'ru' ? 'ru-MD' : 'ro-MD'))

const units = computed(() => ({
  minutes: (n: number) => t('duration.minutes', { n }),
  hours: (n: number) => t('duration.hours', { n }),
  days: (n: number) => t('duration.days', { n }),
}))
</script>

<template>
  <div class="flex flex-col">
    <div v-if="loading && !device" class="h-0.5 overflow-hidden bg-bg3">
      <div class="h-full w-1/3 animate-pulse bg-acc" />
    </div>
    <p v-else-if="error" class="m-0 px-5 py-4 text-red" data-test="device-load-error">
      {{ errorMessage(error) }}
    </p>

    <template v-else-if="device">
      <PageBanner v-if="device.archived_at" tone="neutral" data-test="archived-banner">
        <template #text>{{ $t('devices.archivedBanner') }}</template>
        <UiButton
          v-if="!readOnly"
          size="sm"
          class="bg-bg!"
          :loading="busy"
          data-test="device-restore"
          @click="setArchived(false)"
        >
          {{ $t('devices.restore') }}
        </UiButton>
      </PageBanner>

      <PageHeader
        :title="device.name"
        :crumbs="[{ label: $t('devices.title'), to: { name: 'Home' } }]"
      >
        <template #title>
          <UiChip
            v-for="kind in device.active_alarms"
            :key="kind"
            tone="red"
            data-test="device-active-alarm"
          >
            {{ $t(`alarmKinds.${kind}`) }}
          </UiChip>
        </template>
        <template v-if="!device.archived_at && !readOnly">
          <UiButton data-test="device-edit" @click="editOpen = true">
            {{ $t('devices.edit') }}
          </UiButton>
          <UiButton
            variant="outline"
            class="font-medium text-fg2! hover:text-fg!"
            data-test="device-archive"
            @click="((actionError = ''), (archiveOpen = true))"
          >
            {{ $t('devices.archive') }}
          </UiButton>
        </template>
      </PageHeader>

      <div
        class="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-x-6 gap-y-4 border-b border-b-solid border-line p-5"
      >
        <div>
          <div class="text-caption text-fg3">{{ $t('devices.devEui') }}</div>
          <div class="mt-[3px] flex items-center gap-1.5">
            <span class="font-mono text-note" data-test="device-dev-eui">
              {{ displayDevEUI(device.dev_eui) }}
            </span>
            <UiCopyButton :value="displayDevEUI(device.dev_eui)" />
          </div>
        </div>
        <div>
          <div class="text-caption text-fg3">{{ $t('devices.lastUplink') }}</div>
          <div class="mt-[3px]" data-test="device-last-uplink">
            {{ device.last_uplink_at ? formatDateTime(device.last_uplink_at, language) : '—' }}
          </div>
        </div>
        <div>
          <div class="text-caption text-fg3">{{ $t('devices.model') }}</div>
          <div class="mt-[3px]" data-test="device-model">{{ modelLabel(device.device_model) }}</div>
        </div>
        <div>
          <div class="text-caption text-fg3">{{ $t('devices.meterType') }}</div>
          <div class="mt-[3px]">
            {{ device.meter_type ? $t(`meterTypes.${device.meter_type}`) : '—' }}
          </div>
        </div>
        <div>
          <div class="text-caption text-fg3">{{ $t('devices.address') }}</div>
          <div class="mt-[3px]">{{ device.address ?? '—' }}</div>
        </div>
        <div>
          <div class="text-caption text-fg3">{{ $t('devices.groups') }}</div>
          <div class="mt-[3px] flex flex-wrap gap-1.5" data-test="device-groups">
            <router-link
              v-for="g in device.groups"
              :key="g.id"
              :to="{ name: 'Home', query: { group: g.id } }"
            >
              {{ g.name }}
            </router-link>
            <span v-if="!device.groups.length">—</span>
          </div>
        </div>
        <div v-if="device.note" class="col-span-full">
          <div class="text-caption text-fg3">{{ $t('devices.note') }}</div>
          <div class="mt-[3px] whitespace-pre-line text-fg2">{{ device.note }}</div>
        </div>
        <p v-if="actionError" class="col-span-full m-0 text-red">{{ actionError }}</p>
      </div>

      <section
        class="flex flex-col gap-4 border-b border-b-solid border-line p-5"
        data-test="section-pulses"
      >
        <div class="flex flex-wrap items-center gap-3">
          <h2 class="app-title m-0">{{ $t('devices.sections.pulses') }}</h2>
          <span
            v-if="device.device_model.decoder_name"
            class="text-caption text-fg3"
            data-test="device-decoder"
          >
            {{ $t('devices.decoder', { name: device.device_model.decoder_name }) }}
          </span>
          <div class="flex-1" />
          <UiSegmented
            v-if="device.device_model.has_decoder"
            v-model="range"
            :options="rangeItems"
            test-prefix="pulse-range"
            data-test="pulse-range"
          />
        </div>
        <div
          v-if="!device.device_model.has_decoder"
          class="rounded-lg border border-dashed border-line2 p-7 text-center text-fg2"
          data-test="pulses-no-decoder"
        >
          {{ $t('devices.sections.needsDecoder') }}
        </div>
        <p v-else-if="pulsesError" class="m-0 text-red">{{ errorMessage(pulsesError) }}</p>
        <div
          v-else-if="pulses && !pulses.points.length"
          class="rounded-lg border border-dashed border-line2 p-7 text-center text-fg2"
          data-test="pulses-empty"
        >
          {{ $t('pulses.empty') }}
        </div>
        <template v-else-if="pulses">
          <div class="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-4">
            <PulseLineChart :points="pulses.points" :language="language" />
            <DailyPulseChart :days="pulses.days" :language="language" />
          </div>
          <UiTable class="max-w-[560px]" :row="34" data-test="daily-table">
            <thead>
              <tr>
                <th>{{ $t('pulses.day') }}</th>
                <th class="text-right!">{{ $t('pulses.last') }}</th>
                <th class="text-right!">{{ $t('pulses.delta') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="d in dailyRows" :key="d.day">
                <td>{{ dayDate(d.day, language) }}</td>
                <td class="text-right tabular-nums text-fg2">{{ numbers.format(d.last) }}</td>
                <td class="text-right font-medium tabular-nums" data-test="daily-delta">
                  {{ d.delta === null ? '—' : `+${numbers.format(d.delta)}` }}
                </td>
              </tr>
            </tbody>
          </UiTable>
        </template>
      </section>

      <section
        class="flex flex-col gap-3 border-b border-b-solid border-line p-5"
        data-test="section-alarms"
      >
        <div class="flex items-center justify-between gap-3">
          <h2 class="app-title m-0">{{ $t('devices.sections.alarms') }}</h2>
          <UiPager
            v-if="alarmTotal > UPLINKS_PER_PAGE"
            v-model:page="alarmPage"
            :total="alarmTotal"
            :per-page="UPLINKS_PER_PAGE"
          />
        </div>
        <div
          v-if="!device.device_model.has_decoder"
          class="rounded-lg border border-dashed border-line2 p-7 text-center text-fg2"
        >
          {{ $t('devices.sections.needsDecoder') }}
        </div>
        <div
          v-else-if="!alarmTotal"
          class="rounded-lg border border-dashed border-line2 p-7 text-center text-fg2"
          data-test="alarms-empty"
        >
          {{ $t('alarms.empty') }}
        </div>
        <UiTable v-else :row="36" data-test="alarms-table">
          <thead>
            <tr>
              <th>{{ $t('alarms.kind') }}</th>
              <th>{{ $t('alarms.raised') }}</th>
              <th>{{ $t('alarms.cleared') }}</th>
              <th class="text-right!">{{ $t('alarms.duration') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in alarms" :key="a.id">
              <td class="whitespace-nowrap font-medium" data-test="alarm-kind">
                {{ $t(`alarmKinds.${a.kind}`) }}
              </td>
              <td class="whitespace-nowrap text-fg2">
                {{ formatDateTime(a.raised_at, language) }}
              </td>
              <td v-if="a.cleared_at" class="whitespace-nowrap text-fg2">
                {{ formatDateTime(a.cleared_at, language) }}
              </td>
              <td v-else class="whitespace-nowrap text-red" data-test="alarm-active">
                {{ $t('alarms.active') }}
              </td>
              <td class="whitespace-nowrap text-right text-fg2">
                {{ formatDuration(a.raised_at, a.cleared_at, units) }}
              </td>
            </tr>
          </tbody>
        </UiTable>
      </section>

      <section class="flex flex-col gap-3 px-5 pb-[60px] pt-5" data-test="section-uplinks">
        <div class="flex items-center justify-between gap-3">
          <h2 class="app-title m-0">{{ $t('devices.sections.uplinks') }}</h2>
          <UiPager
            v-if="uplinkTotal"
            v-model:page="uplinkPage"
            :total="uplinkTotal"
            :per-page="UPLINKS_PER_PAGE"
          />
        </div>
        <p v-if="uplinksError" class="m-0 text-red">{{ errorMessage(uplinksError) }}</p>
        <div
          v-else-if="!uplinksLoading && uplinkTotal === 0"
          class="rounded-lg border border-dashed border-line2 p-7 text-center text-fg2"
          data-test="uplinks-empty"
        >
          {{ $t('devices.sections.noUplinks') }}
        </div>
        <UiTable
          v-else
          :row="34"
          :class="uplinksLoading ? 'opacity-60' : ''"
          data-test="uplinks-table"
        >
          <thead>
            <tr>
              <th>{{ $t('uplinks.time') }}</th>
              <th class="text-right!">{{ $t('uplinks.fCnt') }}</th>
              <th>{{ $t('uplinks.payload') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in uplinks" :key="u.id">
              <td class="whitespace-nowrap text-fg2">
                {{ formatDateTime(u.received_at, language) }}
              </td>
              <td class="text-right tabular-nums">{{ numbers.format(u.f_cnt) }}</td>
              <td
                class="whitespace-nowrap font-mono text-caption text-fg2"
                data-test="uplink-payload"
              >
                {{ displayPayload(u.payload_hex) }}
              </td>
            </tr>
          </tbody>
        </UiTable>
      </section>

      <DeviceDialog v-model="editOpen" :device="device" @saved="onSaved" />

      <ConfirmDialog
        v-model="archiveOpen"
        :title="$t('devices.archiveOneTitle')"
        :text="$t('devices.archiveOneConfirm', { name: device.name })"
        :confirm-text="$t('devices.archive')"
        danger
        :loading="busy"
        :error="actionError"
        @confirm="setArchived(true)"
      />
    </template>
  </div>
</template>
