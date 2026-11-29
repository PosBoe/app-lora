<script setup lang="ts">
import { formatDateTime } from '@/lib/i18n'

import OrganizationCreateDialog from './OrganizationCreateDialog.vue'
import TemporaryPasswordDialog from './TemporaryPasswordDialog.vue'
import { useOrganizations, type Member, type Organization } from './use-organizations'

const { t } = useI18n()
const router = useRouter()
const { language } = useLanguage()
const adminView = useAdminView()
const errorMessage = useErrorMessage()
const { organizations, loading, error, reload, create, resetPassword, setActive } =
  useOrganizations()

// firstUser is the user of an organization. The MVP has one user for each.
function firstUser(org: Organization): Member | undefined {
  return org.users[0]
}

function profileText(m: Member | undefined): string {
  if (!m) {
    return ''
  }
  const name = [m.first_name, m.last_name].filter(Boolean).join(' ')
  return [name, m.email, m.phone].filter(Boolean).join(' · ')
}

function time(iso: string | null): string {
  return iso ? formatDateTime(iso, language.value) : t('organizations.never')
}

//------------------------------------------------------------------------------

const createOpen = shallowRef(false)
const creating = shallowRef(false)
const createError = shallowRef('')

const shownOpen = shallowRef(false)
const shownLogin = shallowRef('')
const shownPassword = shallowRef('')
const shownReset = shallowRef(false)

function showPassword(login: string, password: string, reset: boolean) {
  shownLogin.value = login
  shownPassword.value = password
  shownReset.value = reset
  shownOpen.value = true
}

// openView starts the admin view of an organization.
async function openView(org: Organization) {
  adminView.open({ id: org.id, name: org.name })
  await router.push({ name: 'Home' })
}

function date(iso: string): string {
  return new Intl.DateTimeFormat(language.value === 'ru' ? 'ru-MD' : 'ro-MD', {
    timeZone: 'Europe/Chisinau',
    dateStyle: 'short',
  }).format(new Date(iso))
}

function openCreate() {
  createError.value = ''
  createOpen.value = true
}

async function submitCreate(name: string, login: string) {
  creating.value = true
  createError.value = ''
  try {
    const created = await create(name, login)
    createOpen.value = false
    showPassword(created.organization.users[0]?.login ?? login, created.temporary_password, false)
  } catch (err) {
    createError.value = errorMessage(err)
  } finally {
    creating.value = false
  }
}

//------------------------------------------------------------------------------

type Pending =
  | { kind: 'reset'; org: Organization; member: Member }
  | { kind: 'deactivate' | 'reactivate'; org: Organization }

const pending = shallowRef<Pending>()
const confirmOpen = shallowRef(false)
const confirming = shallowRef(false)
const confirmError = shallowRef('')

const confirmText = computed(() => {
  const p = pending.value
  if (!p) {
    return ''
  }
  if (p.kind === 'reset') {
    return t('organizations.resetConfirm')
  }
  return t(
    p.kind === 'deactivate' ? 'organizations.deactivateConfirm' : 'organizations.reactivateConfirm',
  )
})

const confirmTitle = computed(() => {
  const p = pending.value
  if (!p) {
    return ''
  }
  if (p.kind === 'reset') {
    return t('organizations.resetTitle', { login: p.member.login })
  }
  return t(
    p.kind === 'deactivate' ? 'organizations.deactivateTitle' : 'organizations.reactivateTitle',
    {
      name: p.org.name,
    },
  )
})

const confirmAction = computed(() => {
  const kind = pending.value?.kind
  if (kind === 'reset') {
    return t('organizations.resetSubmit')
  }
  return kind === 'deactivate' ? t('organizations.deactivate') : t('organizations.reactivate')
})

function ask(next: Pending) {
  pending.value = next
  confirmError.value = ''
  confirmOpen.value = true
}

async function confirm() {
  const p = pending.value
  if (!p) {
    return
  }
  confirming.value = true
  confirmError.value = ''
  try {
    if (p.kind === 'reset') {
      const password = await resetPassword(p.member.id)
      confirmOpen.value = false
      showPassword(p.member.login, password, true)
    } else {
      await setActive(p.org.id, p.kind === 'reactivate')
      confirmOpen.value = false
    }
  } catch (err) {
    confirmError.value = errorMessage(err)
  } finally {
    confirming.value = false
  }
}
</script>

<template>
  <div class="flex flex-col">
    <PageHeader :title="$t('organizations.title')">
      <UiButton variant="primary" data-test="organization-add" @click="openCreate">
        {{ $t('organizations.add') }}
      </UiButton>
    </PageHeader>

    <div v-if="error" class="flex items-center gap-3 px-5 py-4">
      <span class="text-red" data-test="organizations-error">{{ errorMessage(error) }}</span>
      <UiButton variant="ghost" size="sm" @click="reload">{{ $t('common.retry') }}</UiButton>
    </div>

    <PageEmpty
      v-else-if="!loading && !organizations.length"
      :title="$t('organizations.emptyTitle')"
      :text="$t('organizations.empty')"
    >
      <UiButton variant="primary" size="lg" @click="openCreate">
        {{ $t('organizations.add') }}
      </UiButton>
    </PageEmpty>

    <UiTable v-else edge hover :row="42" data-test="organizations-table">
      <thead>
        <tr>
          <th>{{ $t('organizations.organization') }}</th>
          <th>{{ $t('organizations.login') }}</th>
          <th>{{ $t('organizations.profile') }}</th>
          <th>{{ $t('organizations.lastLogin') }}</th>
          <th class="text-right!">{{ $t('organizations.devices') }}</th>
          <th>{{ $t('organizations.lastUplink') }}</th>
          <th>{{ $t('organizations.created') }}</th>
          <th />
        </tr>
      </thead>
      <tbody>
        <tr v-for="org in organizations" :key="org.id">
          <td class="whitespace-nowrap">
            <div class="flex items-center gap-2">
              <span class="font-medium" data-test="organization-row-name">{{ org.name }}</span>
              <UiChip
                :tone="org.deactivated_at ? 'neutral' : 'green'"
                data-test="organization-status"
              >
                {{
                  org.deactivated_at ? $t('organizations.deactivated') : $t('organizations.active')
                }}
              </UiChip>
            </div>
          </td>
          <td class="font-mono text-caption text-fg2">{{ firstUser(org)?.login }}</td>
          <td class="max-w-[150px] truncate whitespace-nowrap" :title="profileText(firstUser(org))">
            <span v-if="profileText(firstUser(org))" class="text-fg2">
              {{ profileText(firstUser(org)) }}
            </span>
            <span v-else class="italic text-fg3" data-test="profile-missing">
              {{ $t('organizations.profileMissing') }}
            </span>
          </td>
          <td class="whitespace-nowrap text-fg2">
            {{ time(firstUser(org)?.last_login_at ?? null) }}
          </td>
          <td class="text-right tabular-nums">{{ org.device_count }}</td>
          <td class="whitespace-nowrap text-fg2">
            {{ org.last_uplink_at ? time(org.last_uplink_at) : '—' }}
          </td>
          <td class="whitespace-nowrap text-fg3">{{ date(org.created_at) }}</td>
          <td class="whitespace-nowrap text-right">
            <UiButton
              size="sm"
              class="mr-0.5"
              :data-test="`organization-open-${org.id}`"
              @click="openView(org)"
            >
              {{ $t('organizations.open') }}
            </UiButton>
            <UiButton
              v-if="firstUser(org)"
              variant="ghost"
              size="sm"
              class="font-normal"
              :data-test="`action-reset-${org.id}`"
              @click="ask({ kind: 'reset', org, member: firstUser(org)! })"
            >
              {{ $t('organizations.resetPassword') }}
            </UiButton>
            <UiButton
              v-if="org.deactivated_at"
              variant="ghost"
              size="sm"
              class="font-normal"
              :data-test="`action-reactivate-${org.id}`"
              @click="ask({ kind: 'reactivate', org })"
            >
              {{ $t('organizations.reactivate') }}
            </UiButton>
            <UiButton
              v-else
              variant="ghost"
              size="sm"
              class="font-normal"
              :data-test="`action-deactivate-${org.id}`"
              @click="ask({ kind: 'deactivate', org })"
            >
              {{ $t('organizations.deactivate') }}
            </UiButton>
          </td>
        </tr>
      </tbody>
    </UiTable>

    <OrganizationCreateDialog
      v-model="createOpen"
      :loading="creating"
      :error="createError"
      @submit="submitCreate"
    />

    <ConfirmDialog
      v-model="confirmOpen"
      :title="confirmTitle"
      :text="confirmText"
      :confirm-text="confirmAction"
      :danger="pending?.kind !== 'reactivate'"
      :loading="confirming"
      :error="confirmError"
      @confirm="confirm"
    />

    <TemporaryPasswordDialog
      v-model="shownOpen"
      :login="shownLogin"
      :password="shownPassword"
      :reset="shownReset"
    />
  </div>
</template>
