<script setup lang="ts">
import { formatDateTime } from '@/lib/i18n'

import { displayDevEUI } from './use-devices'
import { daysLeft, type Unmatched } from './use-uplinks'

// UnmatchedWarning tells which DevEUIs send uplinks that no device of the
// organization takes, and offers to add each one (device:G9). readOnly hides
// the add buttons.
defineProps<{ unmatched: Unmatched[]; readOnly?: boolean }>()

const emit = defineEmits<{ add: [devEui: string] }>()

const { language } = useLanguage()
const open = shallowRef(false)
</script>

<template>
  <div
    v-if="unmatched.length"
    class="mx-5 mt-3.5 rounded-lg border border-solid border-line2 bg-amber-bg"
    data-test="unmatched-warning"
  >
    <div class="flex items-center gap-2.5 px-3 py-[9px]">
      <UiDot tone="amber" />
      <span class="min-w-0 flex-1 text-fg" data-test="unmatched-summary">
        <i18n-t keypath="unmatched.summary" tag="span" scope="global">
          <template #n>
            <b class="font-semibold">{{ $t('unmatched.devEuiCount', { n: unmatched.length }) }}</b>
          </template>
        </i18n-t>
      </span>
      <UiButton
        variant="outline"
        size="sm"
        class="bg-bg! font-normal"
        data-test="unmatched-toggle"
        @click="open = !open"
      >
        {{ open ? $t('unmatched.hide') : $t('unmatched.show') }}
      </UiButton>
    </div>

    <div v-if="open" class="rounded-b-lg border-t border-t-solid border-line2 bg-bg">
      <UiTable data-test="unmatched-list" class="border-none! rounded-none!">
        <thead>
          <tr>
            <th>DevEUI</th>
            <th class="text-right!">{{ $t('unmatched.count') }}</th>
            <th>{{ $t('unmatched.last') }}</th>
            <th>{{ $t('unmatched.integration') }}</th>
            <th>{{ $t('unmatched.left') }}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in unmatched" :key="u.dev_eui">
            <td class="whitespace-nowrap font-mono text-caption">{{ displayDevEUI(u.dev_eui) }}</td>
            <td class="text-right tabular-nums">{{ u.count }}</td>
            <td class="whitespace-nowrap text-fg2">
              {{ formatDateTime(u.last_received_at, language) }}
            </td>
            <td class="whitespace-nowrap text-fg2">{{ u.integration_name ?? '—' }}</td>
            <td class="whitespace-nowrap text-fg2">
              {{ $t('unmatched.days', { n: daysLeft(u.deletes_at) }) }}
            </td>
            <td class="text-right">
              <UiButton
                v-if="!readOnly"
                size="sm"
                class="font-normal"
                :data-test="`unmatched-add-${u.dev_eui}`"
                @click="emit('add', u.dev_eui)"
              >
                {{ $t('devices.add') }}
              </UiButton>
            </td>
          </tr>
        </tbody>
      </UiTable>
    </div>
  </div>
</template>
