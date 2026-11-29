<script setup lang="ts">
defineOptions({ name: 'AppToast' })

// AppToast shows the message of useToast, inverted, at the bottom center.
const { message } = useToast()
</script>

<template>
  <Transition name="app-toast">
    <div
      v-if="message"
      role="status"
      class="fixed bottom-6 left-1/2 z-[2500] -translate-x-1/2 rounded-lg bg-fg px-3.5 py-[9px] text-note font-medium text-bg shadow-pop"
      data-test="toast"
    >
      {{ message }}
    </div>
  </Transition>
</template>

<style scoped>
.app-toast-enter-active,
.app-toast-leave-active {
  transition: opacity 0.15s;
}

.app-toast-enter-from,
.app-toast-leave-to {
  opacity: 0;
}
</style>
