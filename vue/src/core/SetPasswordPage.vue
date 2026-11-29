<script setup lang="ts">
const router = useRouter()
const session = useSession()
const errorMessage = useErrorMessage()
const { t } = useI18n()

// MIN_PASSWORD mirrors the shortest password in core/passwords.go.
const MIN_PASSWORD = 8

const current = shallowRef('')
const next = shallowRef('')
const repeat = shallowRef('')
const submitting = shallowRef(false)
const error = shallowRef('')
// bad names the field with the error, so the field gets a red border.
const bad = shallowRef<'current' | 'next' | 'repeat' | ''>('')

// check returns the first broken rule, before the server is asked.
function check(): typeof bad.value {
  if (!current.value) {
    error.value = t('setPassword.currentRequired')
    return 'current'
  }
  if (next.value.length < MIN_PASSWORD) {
    error.value = t('setPassword.tooShort')
    return 'next'
  }
  if (next.value !== repeat.value) {
    error.value = t('setPassword.mismatch')
    return 'repeat'
  }
  return ''
}

async function submit() {
  error.value = ''
  bad.value = check()
  if (bad.value) {
    return
  }
  submitting.value = true
  try {
    await session.changePassword(current.value, next.value)
    useToast().show(t('setPassword.saved'))
    await router.push('/')
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    submitting.value = false
  }
}

async function signOut() {
  await session.logout()
  await router.push({ name: 'Login' })
}
</script>

<template>
  <div class="box-border flex min-h-screen items-center justify-center p-6">
    <form
      class="flex w-full max-w-[360px] flex-col gap-3.5"
      data-test="set-password-form"
      @submit.prevent="submit"
    >
      <div class="mb-2">
        <h1 class="m-0 text-display font-semibold tracking-[-0.01em]">
          {{ $t('setPassword.title') }}
        </h1>
        <div class="mt-1.5 text-fg2">{{ $t('setPassword.intro') }}</div>
      </div>
      <UiField :label="$t('setPassword.current')">
        <UiInput
          v-model="current"
          size="lg"
          type="password"
          autocomplete="current-password"
          :error="bad === 'current'"
          data-test="current-input"
        />
      </UiField>
      <UiField :label="$t('setPassword.next')" :hint="$t('setPassword.rule')">
        <UiInput
          v-model="next"
          size="lg"
          type="password"
          autocomplete="new-password"
          :error="bad === 'next'"
          data-test="next-input"
        />
      </UiField>
      <UiField :label="$t('setPassword.repeat')">
        <UiInput
          v-model="repeat"
          size="lg"
          type="password"
          autocomplete="new-password"
          :error="bad === 'repeat'"
          data-test="repeat-input"
        />
      </UiField>
      <div
        v-if="error"
        class="rounded-md bg-red-bg px-[11px] py-[9px] text-note text-red"
        role="alert"
        data-test="set-password-error"
      >
        {{ error }}
      </div>
      <UiButton
        type="submit"
        variant="primary"
        size="xl"
        class="mt-1"
        block
        :loading="submitting"
        data-test="set-password-submit"
      >
        {{ $t('setPassword.submit') }}
      </UiButton>
      <button
        type="button"
        class="h-7 cursor-pointer border-none bg-transparent font-sans text-caption text-fg3 hover:text-fg"
        data-test="set-password-logout"
        @click="signOut"
      >
        {{ $t('app.logout') }}
      </button>
    </form>
  </div>
</template>
