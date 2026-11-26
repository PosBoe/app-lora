<script setup lang="ts">
import type { IntegrationKind } from './use-integrations'

// IntegrationSecretDialog shows the ingest URL and the secret of an
// integration one time, with the setup steps of its network server. It closes
// only from its button, so the user cannot lose the secret by a stray click.
const props = defineProps<{
  kind: IntegrationKind
  name: string
  url: string
  secret: string
  // fresh is true after a create, false after a new key.
  fresh: boolean
}>()

const open = defineModel<boolean>({ required: true })

const { tm, rt } = useI18n()
const header = computed(() => `Authorization: Bearer ${props.secret}`)
const steps = computed(() =>
  (tm(`integrations.steps.${props.kind}`) as unknown[]).map((s) => rt(s as never)),
)
</script>

<template>
  <UiDialog
    v-model="open"
    :title="`${fresh ? $t('integrations.createdTitle') : $t('integrations.rekeyedTitle')} · ${name}`"
    :max-width="560"
    :top="8"
    persistent
    data-test="integration-secret-dialog"
  >
    <p class="-mt-2 mb-0 text-note text-amber">{{ $t('integrations.secretOnce') }}</p>
    <div>
      <div class="mb-1.5 text-caption text-fg2">{{ $t('integrations.url') }}</div>
      <div
        class="flex items-center gap-2 rounded-md border border-solid border-line2 bg-bg px-2.5 py-2"
      >
        <span class="min-w-0 flex-1 break-all font-mono text-caption" data-test="integration-url">{{
          url
        }}</span>
        <UiCopyButton :value="url" size="sm" />
      </div>
    </div>
    <div>
      <div class="mb-1.5 text-caption text-fg2">{{ $t('integrations.headerName') }}</div>
      <div
        class="flex items-center gap-2 rounded-md border border-solid border-line2 bg-bg px-2.5 py-2"
      >
        <span
          class="min-w-0 flex-1 break-all font-mono text-caption"
          data-test="integration-secret"
          >{{ header }}</span
        >
        <UiCopyButton :value="header" size="sm" data-test="copy-secret" />
      </div>
    </div>
    <div class="mt-1">
      <div class="mb-2 text-caption text-fg2">
        {{ $t('integrations.stepsTitle', { kind: $t(`integrations.kindShort.${kind}`) }) }}
      </div>
      <ol class="m-0 flex list-none flex-col gap-2 p-0" data-test="integration-steps">
        <li v-for="(step, i) in steps" :key="i" class="flex gap-2.5">
          <span
            class="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-bg3 text-[11px] font-semibold text-fg2"
          >
            {{ i + 1 }}
          </span>
          <span>{{ step }}</span>
        </li>
      </ol>
    </div>
    <template #actions>
      <UiButton
        variant="primary"
        size="lg"
        class="px-3.5"
        data-test="secret-close"
        @click="open = false"
      >
        {{ $t('integrations.saved') }}
      </UiButton>
    </template>
  </UiDialog>
</template>
