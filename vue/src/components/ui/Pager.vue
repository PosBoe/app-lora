<script setup lang="ts">
defineOptions({ name: 'UiPager' })

// UiPager shows the range of a page of a list, "1–50 of 248", with Back and
// Next. spread puts the range on the left and the buttons on the right.
// found shows the count of a filtered list, "Found: 12", in place of the range.
const props = defineProps<{ total: number; perPage: number; spread?: boolean; found?: boolean }>()

const page = defineModel<number>('page', { required: true })

const { locale } = useI18n()

const numbers = computed(() => new Intl.NumberFormat(locale.value === 'ru' ? 'ru-MD' : 'ro-MD'))
const first = computed(() => (props.total ? (page.value - 1) * props.perPage + 1 : 0))
const last = computed(() => Math.min(props.total, page.value * props.perPage))
const hasNext = computed(() => last.value < props.total)
</script>

<template>
  <div
    class="flex items-center gap-2 text-caption text-fg3"
    :class="spread ? 'justify-between' : ''"
  >
    <span v-if="found && total <= perPage" data-test="pager-range">
      {{ $t('common.found', { n: numbers.format(total) }) }}
    </span>
    <span v-else data-test="pager-range">
      {{
        $t('common.range', {
          from: numbers.format(first),
          to: numbers.format(last),
          total: numbers.format(total),
        })
      }}
    </span>
    <div class="flex gap-1">
      <UiButton
        variant="outline"
        size="sm"
        class="font-normal text-fg2!"
        :disabled="page <= 1"
        data-test="pager-prev"
        @click="page = page - 1"
      >
        {{ $t('common.prev') }}
      </UiButton>
      <UiButton
        variant="outline"
        size="sm"
        class="font-normal text-fg2!"
        :disabled="!hasNext"
        data-test="pager-next"
        @click="page = page + 1"
      >
        {{ $t('common.next') }}
      </UiButton>
    </div>
  </div>
</template>
