<script setup lang="ts">
defineOptions({ name: 'UiTable' })

// UiTable draws a data table. Put <thead> and <tbody> in the slot. The
// wrapper scrolls the table sideways when it is wider than the page.
//
// - edge: the table spans the page; the first and the last column keep 20px
//   from the edge. Otherwise the table sits in a framed card.
// - hover: a row lights up under the pointer.
// - row: the row height in px.
withDefaults(defineProps<{ edge?: boolean; hover?: boolean; row?: number }>(), { row: 38 })
</script>

<template>
  <div
    class="ui-table flex-shrink-0 overflow-x-auto overflow-y-hidden"
    :class="[
      edge ? 'is-edge' : 'is-framed rounded-lg border border-solid border-line',
      hover ? 'is-hover' : '',
    ]"
    :style="{ '--ui-row': `${row}px` }"
  >
    <table class="w-full border-collapse">
      <slot />
    </table>
  </div>
</template>

<style scoped>
.ui-table :deep(th) {
  height: 34px;
  padding: 0 12px;
  border-bottom: 1px solid var(--line);
  color: var(--fg3);
  font-size: 12px;
  font-weight: 500;
  text-align: left;
  white-space: nowrap;
}

.ui-table :deep(td) {
  height: var(--ui-row);
  padding: 0 12px;
  border-bottom: 1px solid var(--line);
}

.ui-table.is-edge :deep(th:first-child),
.ui-table.is-edge :deep(td:first-child) {
  padding-left: 20px;
}

.ui-table.is-edge :deep(th:last-child),
.ui-table.is-edge :deep(td:last-child) {
  padding-right: 20px;
}

.ui-table.is-framed :deep(th) {
  height: 32px;
  padding: 0 14px;
}

.ui-table.is-framed :deep(td) {
  padding: 0 14px;
}

.ui-table.is-framed :deep(tbody tr:last-child td) {
  border-bottom: none;
}

.ui-table.is-hover :deep(tbody tr:hover) {
  background: var(--bg2);
}
</style>
