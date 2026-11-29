<script setup lang="ts">
import { useAdminModels, type AdminModel } from './use-admin-models'

const { language } = useLanguage()
const errorMessage = useErrorMessage()
const { models, decoders, loading, error, reload, setDecoder } = useAdminModels()

const decoderItems = computed(() => decoders.value.map((d) => ({ value: d.id, label: d.name })))

const saving = shallowRef<number>()
const saveError = shallowRef('')

async function choose(m: AdminModel, decoder: string | null) {
  saving.value = m.id
  saveError.value = ''
  try {
    await setDecoder(m.id, decoder)
  } catch (err) {
    saveError.value = errorMessage(err)
  } finally {
    saving.value = undefined
  }
}

// While uplinks wait for the decode worker, the page looks again after a
// few seconds.
const decoding = computed(() => models.value.some((m) => m.pending_uplinks > 0))
useIntervalFn(() => decoding.value && reload(), 3000)

// The server gives only the uplinks that still wait. The bar measures them
// against the most that waited since this page saw the model start.
const peak = new Map<number, number>()
watch(models, (list) => {
  for (const m of list) {
    if (m.pending_uplinks > 0) {
      peak.set(m.id, Math.max(peak.get(m.id) ?? 0, m.pending_uplinks))
    } else {
      peak.delete(m.id)
    }
  }
})

function progress(m: AdminModel): number {
  const most = peak.get(m.id) ?? m.pending_uplinks
  return most ? Math.max(4, Math.round(((most - m.pending_uplinks) / most) * 100)) : 0
}

const numbers = computed(() => new Intl.NumberFormat(language.value === 'ru' ? 'ru-MD' : 'ro-MD'))
</script>

<template>
  <div class="flex flex-col">
    <PageHeader :title="$t('adminModels.title')">
      <template #title>
        <span v-if="decoding" class="text-caption text-acc-fg">{{
          $t('adminModels.decodingAny')
        }}</span>
      </template>
    </PageHeader>

    <p v-if="saveError" class="m-0 px-5 pt-3 text-red" data-test="admin-model-error">
      {{ saveError }}
    </p>

    <div v-if="error" class="flex items-center gap-3 px-5 py-4">
      <span class="text-red">{{ errorMessage(error) }}</span>
      <UiButton variant="ghost" size="sm" @click="reload">{{ $t('common.retry') }}</UiButton>
    </div>

    <PageEmpty
      v-else-if="!loading && !models.length"
      :title="$t('adminModels.emptyTitle')"
      :text="$t('adminModels.empty')"
    />

    <UiTable v-else edge :row="46" data-test="admin-models-table">
      <thead>
        <tr>
          <th>{{ $t('adminModels.organization') }}</th>
          <th>{{ $t('models.vendor') }}</th>
          <th>{{ $t('models.model') }}</th>
          <th class="text-right!">{{ $t('models.devices') }}</th>
          <th>{{ $t('adminModels.decoder') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="m in models" :key="m.id">
          <td class="whitespace-nowrap">{{ m.organization_name }}</td>
          <td class="text-fg2">{{ m.vendor }}</td>
          <td class="whitespace-nowrap font-medium">{{ m.model }}</td>
          <td class="text-right tabular-nums text-fg2">{{ m.device_count }}</td>
          <td class="py-1.5!">
            <div class="flex flex-wrap items-center gap-3">
              <UiSelect
                :model-value="m.decoder"
                :options="decoderItems"
                :placeholder="$t('adminModels.noDecoder')"
                size="sm"
                class="min-w-[170px]"
                :disabled="saving === m.id"
                :aria-label="$t('adminModels.decoder')"
                :data-test="`decoder-select-${m.id}`"
                @update:model-value="(v: string | null) => choose(m, v)"
              />
              <div
                v-if="m.pending_uplinks"
                class="flex items-center gap-2 whitespace-nowrap text-caption text-acc-fg"
              >
                <div class="h-1 w-20 overflow-hidden rounded-sm bg-bg3" aria-hidden="true">
                  <div class="h-full bg-acc" :style="{ width: `${progress(m)}%` }" />
                </div>
                <span :data-test="`decoding-${m.id}`">
                  {{
                    $t(
                      'adminModels.decoding',
                      { n: numbers.format(m.pending_uplinks) },
                      m.pending_uplinks,
                    )
                  }}
                </span>
              </div>
            </div>
          </td>
        </tr>
      </tbody>
    </UiTable>
  </div>
</template>
