<script setup lang="ts">
import { formatDateTime } from '@/lib/i18n'

const { health, loading, error, httpStatus, ms, checkedAt, reload } = useHealth()
const { language } = useLanguage()

// rows are the checks, each with the tone of its dot.
const rows = computed(() => {
  const h = health.value
  if (!h) {
    return []
  }
  return [
    {
      key: 'status',
      label: 'server',
      value: h.status,
      tone: h.status === 'ok' ? 'green' : 'amber',
    },
    { key: 'db', label: 'database', value: h.db, tone: h.db === 'ok' ? 'green' : 'red' },
    { key: 'version', label: 'version', value: h.version, tone: 'muted' },
  ] as const
})
</script>

<template>
  <div class="box-border min-h-screen px-6 py-10 font-mono text-note">
    <div class="mx-auto flex max-w-[520px] flex-col gap-4">
      <div class="flex items-center justify-between gap-3 text-fg3">
        <span data-test="health-request">
          GET /api/v1/health<template v-if="httpStatus"> · {{ httpStatus }} · {{ ms }} ms</template>
        </span>
        <UiButton variant="ghost" size="sm" :loading="loading" @click="reload">
          {{ $t('health.refresh') }}
        </UiButton>
      </div>

      <div v-if="rows.length" class="overflow-hidden rounded-lg border border-solid border-line">
        <div
          v-for="r in rows"
          :key="r.key"
          class="flex items-center justify-between gap-3 border-b border-b-solid border-line px-3.5 py-3 last:border-b-0"
        >
          <span class="text-fg2">{{ r.label }}</span>
          <span class="flex items-center gap-2">
            <UiDot :tone="r.tone" />
            <span :data-test="r.key">{{ r.value }}</span>
          </span>
        </div>
      </div>
      <p v-else-if="error" class="m-0 text-red" data-test="error">{{ error }}</p>

      <div v-if="checkedAt" class="text-fg3">
        {{ $t('health.checked', { at: formatDateTime(checkedAt.toISOString(), language) }) }}
      </div>
    </div>
  </div>
</template>
