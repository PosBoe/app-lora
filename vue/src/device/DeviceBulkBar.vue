<script setup lang="ts">
// DeviceBulkBar floats at the bottom of the device list while devices are
// selected: add them to a group, remove them from the filtered group, archive
// them, or clear the selection.
defineProps<{
  count: number
  // groupName is the group of the list filter; it adds "Remove from".
  groupName?: string
  busy?: boolean
}>()

const emit = defineEmits<{ group: []; ungroup: []; archive: []; clear: [] }>()
</script>

<template>
  <div
    class="fixed bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-[9px] border border-solid border-line2 bg-bg2 py-[5px] pl-3.5 pr-[5px] shadow-pop"
    data-test="bulk-bar"
  >
    <span class="mr-2 font-medium" data-test="bulk-count">
      {{ $t('devices.selected', { n: count }) }}
    </span>
    <UiButton
      variant="ghost"
      class="font-normal text-fg!"
      :disabled="busy"
      data-test="add-to-group"
      @click="emit('group')"
    >
      {{ $t('devices.toGroup') }}
    </UiButton>
    <UiButton
      v-if="groupName"
      variant="ghost"
      class="font-normal text-fg!"
      :disabled="busy"
      data-test="remove-from-group"
      @click="emit('ungroup')"
    >
      {{ $t('devices.removeFrom', { name: groupName }) }}
    </UiButton>
    <UiButton
      variant="ghost"
      class="font-normal text-fg!"
      :disabled="busy"
      data-test="archive-selected"
      @click="emit('archive')"
    >
      {{ $t('devices.archive') }}
    </UiButton>
    <UiButton
      variant="ghost"
      class="w-7 px-0! text-[15px]! font-normal"
      :aria-label="$t('devices.clearSelection')"
      data-test="bulk-clear"
      @click="emit('clear')"
    >
      ×
    </UiButton>
  </div>
</template>
