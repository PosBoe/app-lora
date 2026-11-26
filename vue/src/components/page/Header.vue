<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

defineOptions({ name: 'PageHeader' })

// PageHeader is the 48px bar at the top of a page: the title, or breadcrumbs
// that end in the title, then the actions on the right. A count follows the
// title in the quiet ink. The slot `title` adds content after the title,
// such as alarm chips.
defineProps<{
  title: string
  count?: string | number
  crumbs?: { label: string; to: RouteLocationRaw }[]
}>()
</script>

<template>
  <div
    class="box-border flex h-12 flex-shrink-0 items-center gap-2.5 border-b border-b-solid border-line px-5"
  >
    <template v-for="c in crumbs" :key="c.label">
      <router-link
        :to="c.to"
        class="whitespace-nowrap text-title text-fg3! hover:text-fg! hover:no-underline"
        data-test="crumb"
      >
        {{ c.label }}
      </router-link>
      <span class="-mx-0.5 text-fg3">/</span>
    </template>
    <h1 class="m-0 truncate text-title font-medium" data-test="page-title">{{ title }}</h1>
    <span v-if="count !== undefined" class="text-caption text-fg3" data-test="page-count">
      {{ count }}
    </span>
    <slot name="title" />
    <div class="flex-1" />
    <slot />
  </div>
</template>
