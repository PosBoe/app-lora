<script setup lang="ts">
import { INTEGRATION_KINDS, type IntegrationKind } from './use-integrations'

// IntegrationDialog asks for the name and, for a new integration, the
// network server kind. The parent runs the action on `submit`.
const props = defineProps<{
  title: string
  // initialName is set to rename an integration; the kind then stays.
  initialName?: string
  loading?: boolean
  error?: string
}>()

const open = defineModel<boolean>({ required: true })

const emit = defineEmits<{ submit: [name: string, kind: IntegrationKind] }>()

const { t } = useI18n()
const name = shallowRef('')
const kind = shallowRef<IntegrationKind>('chirpstack')

const kindItems = computed(() =>
  INTEGRATION_KINDS.map((k) => ({ value: k, label: t(`integrations.kindShort.${k}`) })),
)

watch(
  open,
  (isOpen) => {
    if (isOpen) {
      name.value = props.initialName ?? ''
      kind.value = 'chirpstack'
    }
  },
  { immediate: true },
)

function submit() {
  if (!props.loading) {
    emit('submit', name.value, kind.value)
  }
}
</script>

<template>
  <UiDialog
    v-model="open"
    :title="title"
    :max-width="440"
    form
    data-test="integration-dialog"
    @submit="submit"
  >
    <UiField :label="$t('integrations.name')">
      <UiInput
        v-model="name"
        inset
        :placeholder="$t('integrations.nameExample')"
        autofocus
        data-test="integration-name-input"
      />
    </UiField>
    <UiField v-if="initialName === undefined" :label="$t('integrations.kind')" tag="div">
      <UiSegmented
        v-model="kind"
        :options="kindItems"
        class="h-[30px]! self-start"
        size="lg"
        test-prefix="integration-kind"
        data-test="integration-kind-select"
      />
    </UiField>
    <p v-if="error" class="m-0 text-note text-red" data-test="integration-error">{{ error }}</p>
    <template #actions>
      <UiButton variant="outline" size="lg" @click="open = false">
        {{ $t('common.cancel') }}
      </UiButton>
      <UiButton
        type="submit"
        variant="primary"
        size="lg"
        :loading="loading"
        :disabled="!name.trim()"
        data-test="integration-submit"
      >
        {{ initialName === undefined ? $t('common.create') : $t('common.save') }}
      </UiButton>
    </template>
  </UiDialog>
</template>
