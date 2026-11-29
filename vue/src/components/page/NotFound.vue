<script setup lang="ts">
defineOptions({ name: 'PageNotFound' })
</script>

<template>
  <div
    class="box-border flex min-h-screen flex-col items-center justify-center gap-2.5 p-6 text-center"
  >
    <div class="font-mono text-caption text-fg3">404</div>
    <div class="text-display font-semibold">{{ $t('notFound.title') }}</div>
    <div class="text-fg2">{{ $t('notFound.text') }}</div>
    <router-link to="/" class="mt-2">{{ $t('notFound.home') }}</router-link>
  </div>
</template>
