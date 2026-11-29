<script setup lang="ts">
import { apiErrorCode } from '@/lib/api'
import { LANGUAGES, type Language } from '@/lib/i18n'

// The profile page has two forms: the contacts with the UI language, and the
// password change.

// MIN_PASSWORD mirrors the shortest password in core/passwords.go.
const MIN_PASSWORD = 8
// PHONE_PREFIX mirrors phonePrefix in core/profile.go.
const PHONE_PREFIX = '+373'

const session = useSession()
const { t } = useI18n()
const { setLanguage } = useLanguage()
const toast = useToast()
const errorMessage = useErrorMessage()

const me = computed(() => session.me.value)

const firstName = shallowRef('')
const lastName = shallowRef('')
const email = shallowRef('')
// phone holds the 8 digits after the prefix.
const phone = shallowRef('')
const language = shallowRef<Language>('ro')

// The form starts from the stored profile, and follows it only when the
// profile or the language changes: a password change gives a new session
// object, and must not drop the contacts that the user has not saved.
watch(
  [() => me.value?.profile, () => me.value?.language],
  ([profile, lang]) => {
    if (!profile || !lang) {
      return
    }
    firstName.value = profile.first_name ?? ''
    lastName.value = profile.last_name ?? ''
    email.value = profile.email ?? ''
    phone.value = (profile.phone ?? '').replace(PHONE_PREFIX, '')
    language.value = lang
  },
  { immediate: true },
)

// A phone keeps its digits only, at most 8.
watch(phone, (v) => {
  const digits = v.replace(/\D/g, '').slice(0, 8)
  if (digits !== v) {
    phone.value = digits
  }
})

const languageItems = computed(() =>
  LANGUAGES.map((l) => ({ value: l, label: t(`languages.${l}`) })),
)

type ProfileErrors = Partial<Record<'name' | 'email' | 'phone' | 'form', string>>
const errors = shallowRef<ProfileErrors>({})
const saving = shallowRef(false)

// SERVER_FIELD maps a profile error code to the field it marks.
const SERVER_FIELD: Record<string, keyof ProfileErrors> = {
  first_name_required: 'name',
  last_name_required: 'name',
  profile_name_too_long: 'name',
  email_invalid: 'email',
  phone_invalid: 'phone',
}

function checkProfile(): ProfileErrors {
  const e: ProfileErrors = {}
  if (!firstName.value.trim() || !lastName.value.trim()) {
    e.name = t('profile.nameRequired')
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    e.email = t('errors.email_invalid')
  }
  if (!/^\d{8}$/.test(phone.value)) {
    e.phone = t('errors.phone_invalid')
  }
  return e
}

async function saveProfile() {
  errors.value = checkProfile()
  if (Object.keys(errors.value).length) {
    return
  }
  saving.value = true
  try {
    const next = await session.updateProfile({
      first_name: firstName.value,
      last_name: lastName.value,
      email: email.value,
      phone: PHONE_PREFIX + phone.value,
      language: language.value,
    })
    setLanguage(next.language)
    toast.show(t('profile.saved'))
  } catch (err) {
    const field = SERVER_FIELD[apiErrorCode(err)]
    errors.value = { [field ?? 'form']: errorMessage(err) }
  } finally {
    saving.value = false
  }
}

//------------------------------------------------------------------------------

const current = shallowRef('')
const next = shallowRef('')
const passwordError = shallowRef('')

// The name and the password errors sit under two fields each, so the
// fields name them by id.
const nameErrorId = useId()
const passwordErrorId = useId()
const changing = shallowRef(false)

async function savePassword() {
  passwordError.value = ''
  if (!current.value) {
    passwordError.value = t('profile.currentRequired')
    return
  }
  if (next.value.length < MIN_PASSWORD) {
    passwordError.value = t('errors.password_too_short')
    return
  }
  changing.value = true
  try {
    await session.changePassword(current.value, next.value)
    current.value = ''
    next.value = ''
    toast.show(t('profile.passwordChanged'))
  } catch (err) {
    passwordError.value = errorMessage(err)
  } finally {
    changing.value = false
  }
}
</script>

<template>
  <div class="flex flex-col">
    <PageHeader :title="$t('profile.title')">
      <template #title>
        <span
          class="text-caption"
          :class="me?.profile.complete ? 'text-green' : 'text-amber'"
          data-test="profile-status"
        >
          {{ me?.profile.complete ? $t('profile.complete') : $t('profile.incomplete') }}
        </span>
      </template>
    </PageHeader>

    <div class="flex max-w-[520px] flex-col gap-7 px-5 pb-[60px] pt-6">
      <form
        class="flex flex-col gap-3.5"
        data-test="profile-form"
        novalidate
        @submit.prevent="saveProfile"
      >
        <div class="text-caption font-medium uppercase tracking-[0.04em] text-fg3">
          {{ $t('profile.contacts') }}
        </div>
        <div class="flex flex-col gap-1.5">
          <div class="grid grid-cols-2 gap-3">
            <UiField :label="$t('profile.firstName')">
              <UiInput
                v-model="firstName"
                autocomplete="given-name"
                :error="!!errors.name"
                :aria-describedby="errors.name ? nameErrorId : undefined"
                data-test="first-name-input"
              />
            </UiField>
            <UiField :label="$t('profile.lastName')">
              <UiInput
                v-model="lastName"
                autocomplete="family-name"
                :error="!!errors.name"
                :aria-describedby="errors.name ? nameErrorId : undefined"
                data-test="last-name-input"
              />
            </UiField>
          </div>
          <span
            v-if="errors.name"
            :id="nameErrorId"
            class="text-caption text-red"
            data-test="field-error"
          >
            {{ errors.name }}
          </span>
        </div>
        <UiField :label="$t('profile.email')" :error="errors.email">
          <UiInput
            v-model="email"
            type="email"
            autocomplete="email"
            :placeholder="$t('profile.emailExample')"
            :error="!!errors.email"
            data-test="email-input"
          />
        </UiField>
        <UiField :label="$t('profile.phone')" :error="errors.phone">
          <UiInput
            v-model="phone"
            :prefix="PHONE_PREFIX"
            inputmode="numeric"
            autocomplete="tel-national"
            placeholder="69123456"
            class="tabular-nums"
            :error="!!errors.phone"
            data-test="phone-input"
          />
        </UiField>
        <UiField :label="$t('profile.language')" :hint="$t('profile.languageHint')">
          <UiSelect v-model="language" :options="languageItems" data-test="language-select" />
        </UiField>
        <div
          v-if="errors.form"
          class="rounded-md bg-red-bg px-[11px] py-2 text-note text-red"
          data-test="profile-error"
        >
          {{ errors.form }}
        </div>
        <UiButton
          type="submit"
          variant="primary"
          size="lg"
          class="mt-1 self-start px-3.5"
          :loading="saving"
          data-test="profile-submit"
        >
          {{ $t('common.save') }}
        </UiButton>
      </form>

      <form
        class="flex flex-col gap-3.5 border-t border-t-solid border-line pt-6"
        data-test="password-form"
        @submit.prevent="savePassword"
      >
        <div class="text-caption font-medium uppercase tracking-[0.04em] text-fg3">
          {{ $t('profile.passwordTitle') }}
        </div>
        <div class="flex flex-col gap-1.5">
          <div class="grid grid-cols-2 gap-3">
            <UiField :label="$t('profile.currentPassword')">
              <UiInput
                v-model="current"
                type="password"
                autocomplete="current-password"
                :error="!!passwordError"
                :aria-describedby="passwordError ? passwordErrorId : undefined"
                data-test="current-password-input"
              />
            </UiField>
            <UiField :label="$t('profile.newPassword')">
              <UiInput
                v-model="next"
                type="password"
                autocomplete="new-password"
                :error="!!passwordError"
                :aria-describedby="passwordError ? passwordErrorId : undefined"
                data-test="new-password-input"
              />
            </UiField>
          </div>
          <span
            v-if="passwordError"
            :id="passwordErrorId"
            class="text-caption text-red"
            data-test="password-error"
          >
            {{ passwordError }}
          </span>
        </div>
        <UiButton
          type="submit"
          size="lg"
          class="self-start px-3.5"
          :loading="changing"
          data-test="password-submit"
        >
          {{ $t('profile.changePassword') }}
        </UiButton>
      </form>
    </div>
  </div>
</template>
