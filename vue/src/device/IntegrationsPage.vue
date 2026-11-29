<script setup lang="ts">
import { formatDateTime } from '@/lib/i18n'

import IntegrationDialog from './IntegrationDialog.vue'
import IntegrationSecretDialog from './IntegrationSecretDialog.vue'
import { useIntegrations, type Integration, type IntegrationKind } from './use-integrations'

const { t, te } = useI18n()
const { language } = useLanguage()
const { readOnly } = useAdminView()
const toast = useToast()
const errorMessage = useErrorMessage()
const { integrations, loading, error, reload, create, rename, regenerate, remove } =
  useIntegrations()

function time(iso: string): string {
  return formatDateTime(iso, language.value)
}

// lastErrorText names the last error of an integration in the UI language.
function lastErrorText(i: Integration): string {
  if (!i.last_error) {
    return ''
  }
  const key = `errors.${i.last_error.code}`
  return te(key) ? t(key) : i.last_error.message
}

//------------------------------------------------------------------------------

// editing is the integration the dialog renames, or undefined to create one.
const editing = shallowRef<Integration>()
const dialogOpen = shallowRef(false)
const saving = shallowRef(false)
const dialogError = shallowRef('')

function openDialog(i?: Integration) {
  editing.value = i
  dialogError.value = ''
  dialogOpen.value = true
}

const secretOpen = shallowRef(false)
const secretKind = shallowRef<IntegrationKind>('chirpstack')
const secretName = shallowRef('')
const secretURL = shallowRef('')
const secret = shallowRef('')
const secretFresh = shallowRef(true)

function showSecret(i: Integration, value: string, fresh: boolean) {
  secretKind.value = i.kind
  secretName.value = i.name
  secretURL.value = i.ingest_url
  secret.value = value
  secretFresh.value = fresh
  secretOpen.value = true
}

// statusTone is the dot of an integration: red after an error, muted before
// the first uplink, else green.
function statusTone(i: Integration): 'red' | 'muted' | 'green' {
  if (i.last_error) {
    return 'red'
  }
  return i.last_uplink_at ? 'green' : 'muted'
}

const numbers = computed(() => new Intl.NumberFormat(language.value === 'ru' ? 'ru-MD' : 'ro-MD'))

async function submit(name: string, kind: IntegrationKind) {
  saving.value = true
  dialogError.value = ''
  try {
    if (editing.value) {
      await rename(editing.value.id, name)
      dialogOpen.value = false
    } else {
      const created = await create(name, kind)
      dialogOpen.value = false
      showSecret(created.integration, created.secret, true)
    }
  } catch (err) {
    dialogError.value = errorMessage(err)
  } finally {
    saving.value = false
  }
}

//------------------------------------------------------------------------------

type Pending = { kind: 'regenerate' | 'delete'; integration: Integration }

const pending = shallowRef<Pending>()
const confirmOpen = shallowRef(false)
const confirming = shallowRef(false)
const confirmError = shallowRef('')

function ask(next: Pending) {
  pending.value = next
  confirmError.value = ''
  confirmOpen.value = true
}

async function confirm() {
  const p = pending.value
  if (!p) {
    return
  }
  confirming.value = true
  confirmError.value = ''
  try {
    if (p.kind === 'regenerate') {
      const value = await regenerate(p.integration.id)
      confirmOpen.value = false
      showSecret(p.integration, value, false)
    } else {
      await remove(p.integration.id)
      confirmOpen.value = false
      toast.show(t('integrations.deleted'))
    }
  } catch (err) {
    confirmError.value = errorMessage(err)
  } finally {
    confirming.value = false
  }
}
</script>

<template>
  <div class="flex flex-col">
    <PageHeader :title="$t('integrations.title')">
      <UiButton
        v-if="!readOnly"
        variant="primary"
        data-test="integration-add"
        @click="openDialog()"
      >
        {{ $t('integrations.add') }}
      </UiButton>
    </PageHeader>

    <div v-if="error" class="flex items-center gap-3 px-5 py-4">
      <span class="text-red">{{ errorMessage(error) }}</span>
      <UiButton variant="ghost" size="sm" @click="reload">{{ $t('common.retry') }}</UiButton>
    </div>

    <PageEmpty
      v-else-if="!loading && !integrations.length"
      :title="$t('integrations.emptyTitle')"
      :text="$t('integrations.empty')"
      data-test="integrations-empty"
    >
      <UiButton v-if="!readOnly" variant="primary" size="lg" @click="openDialog()">
        {{ $t('integrations.add') }}
      </UiButton>
    </PageEmpty>

    <div v-else class="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-3.5 p-5">
      <div
        v-for="i in integrations"
        :key="i.id"
        class="flex min-w-0 flex-col rounded-[10px] border border-solid border-line bg-bg2"
        :data-test="`integration-${i.id}`"
      >
        <div class="flex items-center gap-2 px-4 pb-2.5 pt-3.5">
          <UiDot :tone="statusTone(i)" />
          <span class="min-w-0 truncate text-title font-semibold" data-test="integration-title">
            {{ i.name }}
          </span>
          <UiChip :tone="i.kind === 'ttn' ? 'amber' : 'acc'">
            {{ $t(`integrations.kindShort.${i.kind}`) }}
          </UiChip>
        </div>
        <div
          class="mx-4 flex items-center gap-1.5 rounded-md border border-solid border-line bg-bg px-2 py-1.5"
        >
          <span class="min-w-0 flex-1 truncate font-mono text-chip text-fg2">{{
            i.ingest_url
          }}</span>
          <UiCopyButton :value="i.ingest_url" />
        </div>
        <div class="grid grid-cols-2 gap-2.5 px-4 py-3">
          <div>
            <div class="text-caption text-fg3">{{ $t('integrations.lastUplink') }}</div>
            <div class="mt-0.5" data-test="integration-last-uplink">
              <span v-if="i.last_uplink_at">{{ time(i.last_uplink_at) }}</span>
              <span v-else class="text-amber">{{ $t('integrations.noUplinkYet') }}</span>
            </div>
          </div>
          <div>
            <div class="text-caption text-fg3">{{ $t('integrations.recent') }}</div>
            <div class="mt-0.5 tabular-nums" data-test="integration-recent">
              {{
                $t('integrations.uplinkCount', { n: numbers.format(i.uplinks_24h) }, i.uplinks_24h)
              }}
            </div>
          </div>
        </div>
        <div
          v-if="i.last_error"
          class="mx-4 mb-3 rounded-md bg-red-bg px-[11px] py-[9px]"
          data-test="integration-last-error"
        >
          <div class="flex justify-between gap-2 text-caption">
            <span class="font-mono font-semibold text-red">{{ i.last_error.code }}</span>
            <span class="text-fg3">{{ time(i.last_error.at) }}</span>
          </div>
          <div class="mt-1 text-note text-fg">{{ lastErrorText(i) }}</div>
        </div>
        <div class="flex-1" />
        <div v-if="!readOnly" class="flex gap-0.5 border-t border-t-solid border-line px-2.5 py-2">
          <UiButton variant="ghost" size="sm" class="h-[26px]! font-normal" @click="openDialog(i)">
            {{ $t('integrations.rename') }}
          </UiButton>
          <UiButton
            variant="ghost"
            size="sm"
            class="h-[26px]! font-normal"
            data-test="integration-regenerate"
            @click="ask({ kind: 'regenerate', integration: i })"
          >
            {{ $t('integrations.regenerate') }}
          </UiButton>
          <div class="flex-1" />
          <UiButton
            variant="ghost"
            size="sm"
            danger
            class="h-[26px]! font-normal"
            data-test="integration-delete"
            @click="ask({ kind: 'delete', integration: i })"
          >
            {{ $t('integrations.delete') }}
          </UiButton>
        </div>
      </div>
    </div>

    <IntegrationDialog
      v-model="dialogOpen"
      :title="editing ? $t('integrations.renameTitle') : $t('integrations.createTitle')"
      :initial-name="editing?.name"
      :loading="saving"
      :error="dialogError"
      @submit="submit"
    />

    <IntegrationSecretDialog
      v-model="secretOpen"
      :kind="secretKind"
      :name="secretName"
      :url="secretURL"
      :secret="secret"
      :fresh="secretFresh"
    />

    <ConfirmDialog
      v-model="confirmOpen"
      :title="
        pending
          ? pending.kind === 'delete'
            ? $t('integrations.deleteTitle', { name: pending.integration.name })
            : $t('integrations.regenerateTitle')
          : ''
      "
      :text="
        pending?.kind === 'delete'
          ? $t('integrations.deleteConfirm')
          : $t('integrations.regenerateConfirm')
      "
      :confirm-text="
        pending?.kind === 'delete' ? $t('integrations.delete') : $t('integrations.regenerateSubmit')
      "
      danger
      :loading="confirming"
      :error="confirmError"
      @confirm="confirm"
    />
  </div>
</template>
