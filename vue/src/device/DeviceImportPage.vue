<script setup lang="ts">
import { modelLabel } from './use-device-models'
import { displayDevEUI } from './use-devices'
import {
  commitImport,
  previewImport,
  TEMPLATE_URL,
  type ImportRow,
  type ImportStatus,
  type ImportTotals,
} from './use-device-import'

// The page has three steps in one route: pick a file, check the preview,
// read the result.

// TEMPLATE_EXAMPLE mirrors importTemplate in device/import_handler.go.
const TEMPLATE_EXAMPLE =
  'dev_eui;name;vendor;model;type;address;note;groups\n' +
  '70B3D57ED0001234;Bloc 3, scara 1;Milesight;EM300-DI;water;str. Ștefan cel Mare 1;;"Botanica;Bloc 3"'

const { t, te } = useI18n()
const errorMessage = useErrorMessage()

const file = shallowRef<File | null>(null)
const rows = shallowRef<ImportRow[]>([])
const totals = shallowRef<ImportTotals>()
const result = shallowRef<ImportTotals>()
const busy = shallowRef(false)
const error = shallowRef('')
const shown = shallowRef<ImportStatus | 'all'>('all')
const dragging = shallowRef(false)

async function choose(next: File | null) {
  file.value = next
  rows.value = []
  totals.value = undefined
  result.value = undefined
  error.value = ''
  shown.value = 'all'
  if (!next) {
    return
  }
  busy.value = true
  try {
    const preview = await previewImport(next)
    rows.value = preview.rows
    totals.value = preview.totals
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    busy.value = false
  }
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  void choose(input.files?.[0] ?? null)
  input.value = ''
}

function onDrop(e: DragEvent) {
  dragging.value = false
  const dropped = e.dataTransfer?.files?.[0]
  if (dropped) {
    void choose(dropped)
  }
}

async function runImport() {
  if (!file.value) {
    return
  }
  busy.value = true
  error.value = ''
  try {
    result.value = await commitImport(file.value)
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    busy.value = false
  }
}

function restart() {
  void choose(null)
}

const visible = computed(() =>
  shown.value === 'all' ? rows.value : rows.value.filter((r) => r.status === shown.value),
)

const totalCells = computed(() => {
  const s = totals.value
  if (!s) {
    return []
  }
  return [
    { key: 'new', label: t('import.totalNew'), value: s.new },
    { key: 'exists', label: t('import.totalExists'), value: s.exists },
    { key: 'error', label: t('import.totalError'), value: s.error },
    { key: 'models', label: t('import.totalModels'), value: s.new_models },
    { key: 'groups', label: t('import.totalGroups'), value: s.new_groups },
  ]
})

const filterItems = computed(() => {
  const s = totals.value
  return [
    { value: 'all' as const, label: t('import.all'), count: rows.value.length },
    { value: 'new' as const, label: t('import.filters.new'), count: s?.new ?? 0 },
    { value: 'exists' as const, label: t('import.filters.exists'), count: s?.exists ?? 0 },
    { value: 'error' as const, label: t('import.filters.error'), count: s?.error ?? 0 },
  ]
})

const STATUS_TONE: Record<ImportStatus, 'green' | 'neutral' | 'red'> = {
  new: 'green',
  exists: 'neutral',
  error: 'red',
}

function reason(row: ImportRow): string {
  if (row.status === 'exists') {
    return t('import.existsReason')
  }
  if (row.status === 'error' && row.code) {
    const key = `errors.${row.code}`
    return te(key) ? t(key) : row.code
  }
  return ''
}

// skipped are the rows that the import left out, with the reason.
const skipped = computed(() => rows.value.filter((r) => r.status !== 'new'))
</script>

<template>
  <div class="flex flex-col">
    <PageHeader
      :title="$t('import.title')"
      :crumbs="[{ label: $t('devices.title'), to: { name: 'Home' } }]"
    />

    <!-- Step 3: the result. -->
    <div
      v-if="result"
      class="flex max-w-[560px] flex-col gap-[18px] px-5 py-7"
      data-test="import-result"
    >
      <div>
        <div class="text-[17px] font-semibold">{{ $t('import.doneTitle') }}</div>
        <div class="mt-1 text-fg2" data-test="import-result-text">
          {{
            $t('import.done', {
              n: result.new,
              models: result.new_models,
              groups: result.new_groups,
            })
          }}
        </div>
      </div>
      <div v-if="skipped.length" class="overflow-hidden rounded-lg border border-solid border-line">
        <div
          class="border-b border-b-solid border-line bg-bg2 px-3.5 py-[9px] text-caption text-fg3"
        >
          {{ $t('import.skippedTitle') }}
        </div>
        <div
          v-for="r in skipped"
          :key="r.line"
          class="flex gap-3.5 border-b border-b-solid border-line px-3.5 py-2 last:border-b-0"
        >
          <span class="w-14 flex-shrink-0 text-fg3">{{
            $t('import.lineShort', { n: r.line })
          }}</span>
          <span class="text-fg2">{{ reason(r) }}</span>
        </div>
      </div>
      <div class="flex gap-4">
        <router-link :to="{ name: 'Home' }">{{ $t('import.toList') }}</router-link>
        <a href="#" @click.prevent="restart">{{ $t('import.another') }}</a>
      </div>
    </div>

    <!-- Step 2: the preview. -->
    <div v-else-if="totals" class="flex flex-col gap-4 p-5" data-test="import-preview">
      <div class="flex flex-wrap items-center gap-2.5">
        <span class="rounded-[5px] bg-bg3 px-2 py-[3px] font-mono text-caption">{{
          file?.name
        }}</span>
        <span class="text-caption text-fg3">{{
          $t('import.rows', { n: rows.length }, rows.length)
        }}</span>
        <UiButton
          variant="ghost"
          size="sm"
          class="font-normal text-fg3!"
          data-test="import-again"
          @click="restart"
        >
          {{ $t('import.pickOther') }}
        </UiButton>
      </div>

      <div
        class="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] overflow-hidden rounded-lg border border-solid border-line"
        data-test="import-totals"
      >
        <div
          v-for="c in totalCells"
          :key="c.key"
          class="border-r border-r-solid border-line px-3.5 py-3"
        >
          <div class="text-caption text-fg3">{{ c.label }}</div>
          <div class="mt-0.5 text-display font-semibold tabular-nums">{{ c.value }}</div>
        </div>
      </div>

      <UiSegmented
        v-model="shown"
        :options="filterItems"
        class="self-start"
        test-prefix="import-show"
      />

      <UiTable :row="36" data-test="import-rows">
        <thead>
          <tr>
            <th class="text-right!">{{ $t('import.line') }}</th>
            <th>{{ $t('import.status') }}</th>
            <th>{{ $t('devices.devEui') }}</th>
            <th>{{ $t('devices.name') }}</th>
            <th>{{ $t('devices.model') }}</th>
            <th>{{ $t('devices.groups') }}</th>
            <th>{{ $t('import.reason') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in visible" :key="r.line">
            <td class="text-right tabular-nums text-fg3">{{ r.line }}</td>
            <td>
              <UiChip :tone="STATUS_TONE[r.status]" data-test="import-row-status">
                {{ $t(`import.statuses.${r.status}`) }}
              </UiChip>
            </td>
            <td class="whitespace-nowrap font-mono text-caption text-fg2">
              {{ r.status === 'error' ? r.dev_eui : displayDevEUI(r.dev_eui) }}
            </td>
            <td class="whitespace-nowrap">{{ r.name || '—' }}</td>
            <td class="whitespace-nowrap text-fg2">
              <template v-if="r.vendor && r.model">
                {{ modelLabel({ vendor: r.vendor, model: r.model }) }}
                <UiChip v-if="r.new_model" tone="acc" size="sm" class="ml-1">
                  {{ $t('import.newBadge') }}
                </UiChip>
              </template>
            </td>
            <td class="whitespace-nowrap text-fg2">
              <span v-for="(g, i) in r.groups" :key="g" class="mr-1"
                >{{ g
                }}<UiChip v-if="r.new_groups.includes(g)" tone="acc" size="sm" class="ml-1">{{
                  $t('import.newBadge')
                }}</UiChip
                >{{ i < r.groups.length - 1 ? ',' : '' }}</span
              >
            </td>
            <td class="whitespace-nowrap" :class="r.status === 'error' ? 'text-red' : 'text-fg3'">
              {{ reason(r) }}
            </td>
          </tr>
        </tbody>
      </UiTable>

      <p v-if="error" class="m-0 text-red" data-test="import-error">{{ error }}</p>
      <div class="flex flex-wrap items-center gap-3">
        <UiButton
          variant="primary"
          size="lg"
          class="px-3.5"
          :disabled="!totals.new"
          :loading="busy"
          data-test="import-submit"
          @click="runImport"
        >
          {{ $t('import.submit', { n: totals.new }, totals.new) }}
        </UiButton>
        <span class="text-caption text-fg3">{{ $t('import.skipNote') }}</span>
      </div>
    </div>

    <!-- Step 1: the file. -->
    <div v-else class="flex max-w-[640px] flex-col gap-[18px] px-5 py-7">
      <div class="text-fg2">{{ $t('import.intro') }}</div>
      <div
        class="overflow-x-auto whitespace-pre rounded-lg border border-solid border-line bg-bg2 px-3.5 py-3 font-mono text-caption text-fg2"
      >
        {{ TEMPLATE_EXAMPLE }}
      </div>
      <a :href="TEMPLATE_URL" download class="self-start" data-test="import-template">
        {{ $t('import.template') }}
      </a>
      <label
        class="flex cursor-pointer flex-col items-center gap-1.5 rounded-[10px] border border-dashed px-5 py-9 text-fg2 hover:border-acc hover:text-fg"
        :class="[
          dragging ? 'border-acc text-fg' : 'border-line2',
          busy ? 'pointer-events-none opacity-60' : '',
        ]"
        data-test="import-file"
        @dragover.prevent="dragging = true"
        @dragleave="dragging = false"
        @drop.prevent="onDrop"
      >
        <span class="font-medium text-fg">
          {{ busy ? $t('import.reading') : $t('import.pick') }}
        </span>
        <span class="text-caption">{{ $t('import.drop') }}</span>
        <input
          type="file"
          accept=".csv,text/csv"
          class="sr-only"
          :disabled="busy"
          @change="onFileChange"
        />
      </label>
      <p
        v-if="error"
        class="m-0 rounded-md bg-red-bg px-[11px] py-2 text-note text-red"
        data-test="import-error"
      >
        {{ error }}
      </p>
    </div>
  </div>
</template>
