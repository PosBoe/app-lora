<script setup lang="ts">
import DeviceGroupDialog from './DeviceGroupDialog.vue'
import { useDeviceGroups } from './use-device-groups'

// DeviceGroupPicker selects the groups of a device, and creates a new group
// in place. Each chosen group is a chip with a remove button; the select
// below adds one more.
const selected = defineModel<number[]>({ required: true })

const { t } = useI18n()
const errorMessage = useErrorMessage()
const { groups, create } = useDeviceGroups()

const chosen = computed(() => groups.value.filter((g) => selected.value.includes(g.id)))
const rest = computed(() =>
  groups.value
    .filter((g) => !selected.value.includes(g.id))
    .map((g) => ({ value: g.id, label: g.name })),
)

// adding is the value of the add select; it goes back to null after a pick.
const adding = shallowRef<number | null>(null)
watch(adding, (id) => {
  if (id !== null) {
    selected.value = [...selected.value, id]
    adding.value = null
  }
})

function removeGroup(id: number) {
  selected.value = selected.value.filter((x) => x !== id)
}

const createOpen = shallowRef(false)
const creating = shallowRef(false)
const createError = shallowRef('')

function openCreate() {
  createError.value = ''
  createOpen.value = true
}

async function submitCreate(name: string) {
  creating.value = true
  createError.value = ''
  try {
    const created = await create(name)
    selected.value = [...selected.value, created.id]
    createOpen.value = false
  } catch (err) {
    createError.value = errorMessage(err)
  } finally {
    creating.value = false
  }
}
</script>

<template>
  <div class="flex min-w-0 flex-col gap-1.5" data-test="group-select">
    <div class="flex items-center justify-between gap-2">
      <span class="app-label">{{ t('devices.groups') }}</span>
      <button
        type="button"
        class="cursor-pointer border-none bg-transparent p-0 font-sans text-caption text-acc-fg hover:underline"
        data-test="group-new"
        @click="openCreate"
      >
        {{ t('groups.add') }}
      </button>
    </div>
    <div v-if="chosen.length" class="flex flex-wrap gap-1.5">
      <UiChip v-for="g in chosen" :key="g.id" tone="outline" class="gap-1 pr-1">
        {{ g.name }}
        <button
          type="button"
          class="cursor-pointer border-none bg-transparent p-0 px-0.5 font-sans text-fg3 hover:text-fg"
          :aria-label="t('devices.removeGroup', { name: g.name })"
          @click="removeGroup(g.id)"
        >
          ×
        </button>
      </UiChip>
    </div>
    <UiSelect
      v-model="adding"
      :options="rest"
      :placeholder="groups.length ? t('devices.addGroup') : t('groups.empty')"
      inset
      :aria-label="t('devices.addGroup')"
      data-test="group-add-select"
    />

    <DeviceGroupDialog
      v-model="createOpen"
      :title="t('groups.createTitle')"
      :loading="creating"
      :error="createError"
      @submit="submitCreate"
    />
  </div>
</template>
