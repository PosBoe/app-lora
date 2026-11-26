<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const session = useSession()
const errorMessage = useErrorMessage()

const login = shallowRef('')
const password = shallowRef('')
const submitting = shallowRef(false)
const error = shallowRef('')

// safeRedirect keeps a redirect inside the app: a path that starts with one
// slash.
function safeRedirect(value: unknown): string {
  if (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')) {
    return value
  }
  return '/'
}

async function submit() {
  submitting.value = true
  error.value = ''
  try {
    await session.login(login.value, password.value)
    await router.push(safeRedirect(route.query.redirect))
  } catch (err) {
    error.value = errorMessage(err)
    password.value = ''
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <div class="flex items-center justify-between px-5 py-4">
      <div class="flex items-center gap-2 font-semibold">
        <div class="h-[18px] w-[18px] rounded-[5px] bg-acc" aria-hidden="true" />
        {{ $t('app.name') }}
      </div>
      <LanguageSwitch size="md" />
    </div>

    <div class="flex flex-1 items-center justify-center p-6">
      <form
        class="flex w-full max-w-[340px] flex-col gap-3.5"
        data-test="login-form"
        @submit.prevent="submit"
      >
        <div class="mb-2.5">
          <h1 class="m-0 text-display font-semibold tracking-[-0.01em]">
            {{ $t('login.title') }}
          </h1>
          <div class="mt-1 text-fg2">{{ $t('login.subtitle') }}</div>
        </div>
        <UiField :label="$t('login.login')">
          <UiInput
            v-model="login"
            size="lg"
            autocomplete="username"
            autofocus
            data-test="login-input"
          />
        </UiField>
        <UiField :label="$t('login.password')">
          <UiInput
            v-model="password"
            size="lg"
            type="password"
            autocomplete="current-password"
            data-test="password-input"
          />
        </UiField>
        <div
          v-if="error"
          class="rounded-md bg-red-bg px-[11px] py-[9px] text-note text-red"
          role="alert"
          data-test="login-error"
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
          :disabled="!login || !password"
          data-test="login-submit"
        >
          {{ $t('login.submit') }}
        </UiButton>
      </form>
    </div>
  </div>
</template>
