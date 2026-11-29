<script setup lang="ts">
import type { DeviceGroup } from './use-device-groups'

// DeviceGroupPickDialog picks the group for the selected devices: one of the
// groups, or a new name. It emits `pick` with a group id, or `create` with the
// new name.
const props = defineProps<{
  groups: DeviceGroup[]
  count: number
  loading?: boolean
  error?: string
}>()

const open = defineModel<boolean>({ required: true })

const emit = defineEmits<{ pick: [id: number]; create: [name: string] }>()

const picked = shallowRef<number | null>(null)
const newName = shallowRef('')

watch(open, (isOpen) => {
  if (isOpen) {
    picked.value = props.groups[0]?.id ?? null
    newName.value = ''
  }
})

const canSubmit = computed(() => !!newName.value.trim() || picked.value !== null)

function submit() {
  if (props.loading || !canSubmit.value) {
    return
  }
  const name = newName.value.trim()
  if (name) {
    emit('create', name)
  } else if (picked.value !== null) {
    emit('pick', picked.value)
  }
}
</script>

<template>
  <UiDialog
    v-model="open"
    :title="$t('devices.toGroupTitle', { n: count })"
    :max-width="400"
    :top="14"
    form
    data-test="group-pick-dialog"
    @submit="submit"
  >
    <div class="-mx-2 flex max-h-64 flex-col gap-px overflow-y-auto" role="radiogroup">
      <button
        v-for="g in groups"
        :key="g.id"
        type="button"
        role="radio"
        :aria-checked="picked === g.id && !newName.trim()"
        class="flex h-8 cursor-pointer items-center gap-2.5 rounded-md border-none bg-transparent px-2 text-left font-sans text-body text-fg hover:bg-bg3"
        :data-test="`add-to-group-${g.id}`"
        @click="((picked = g.id), (newName = ''))"
      >
        <span
          class="box-border h-3 w-3 flex-shrink-0 rounded-full border-4 border-solid"
          :class="picked === g.id && !newName.trim() ? 'border-acc' : 'border-line2'"
          aria-hidden="true"
        />
        {{ g.name }}
      </button>
    </div>
    <UiInput
      v-model="newName"
      inset
      :placeholder="$t('devices.newGroupPlaceholder')"
      data-test="new-group-input"
    />
    <p v-if="error" class="m-0 text-note text-red" data-test="group-action-error">{{ error }}</p>
    <template #actions>
      <UiButton variant="outline" size="lg" @click="open = false">
        {{ $t('common.cancel') }}
      </UiButton>
      <UiButton
        type="submit"
        variant="primary"
        size="lg"
        :loading="loading"
        :disabled="!canSubmit"
        data-test="group-pick-submit"
      >
        {{ $t('common.add') }}
      </UiButton>
    </template>
  </UiDialog>
</template>
