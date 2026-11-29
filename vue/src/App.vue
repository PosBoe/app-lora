<script setup lang="ts">
import type { SidebarItem } from '@/components/app/Sidebar.vue'
import { fetchNavCounts, type NavCounts } from '@/device/nav-counts'
import { api } from '@/lib/api'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const { me, logout } = useSession()
const { language, setLanguage } = useLanguage()
const adminView = useAdminView()

// The Vuetify locale and the lang attribute start equal to the vue-i18n
// locale.
setLanguage(language.value)

// shell is a page inside the app: a session with a password the user chose,
// on a page that is not public.
const shell = computed(
  () =>
    me.value !== null &&
    !me.value.password_temporary &&
    !route.meta.public &&
    route.name !== 'SetPassword',
)

// memberNav is the navigation of an organization: for a member, and for an
// admin in the admin view.
const memberNav = computed(() => !me.value?.is_admin || adminView.readOnly.value)

const counts = shallowRef<Partial<NavCounts> & { organizations?: number }>({})

// latestCounts numbers the count requests, so a slow answer for the other
// navigation cannot replace the newest one.
let latestCounts = 0

async function loadCounts() {
  const request = ++latestCounts
  try {
    let next: typeof counts.value
    if (memberNav.value) {
      next = await fetchNavCounts()
    } else {
      const { data } = await api.get<{ organizations: unknown[] }>('/admin/organizations')
      next = { organizations: data.organizations.length }
    }
    if (request === latestCounts) {
      counts.value = next
    }
  } catch {
    // The counts are a hint; the pages work without them.
  }
}

// The counts load when the sidebar section changes, and after a write that
// succeeds, such as a new device or a deleted group.
const reloadCounts = useDebounceFn(() => shell.value && loadCounts(), 300)

// READ_ONLY_POSTS are the POST routes that change no data.
const READ_ONLY_POSTS = ['/devices/import/preview']

api.interceptors.response.use((res) => {
  const method = res.config.method?.toLowerCase()
  const url = res.config.url ?? ''
  if (method && method !== 'get' && !url.startsWith('/auth/') && !READ_ONLY_POSTS.includes(url)) {
    void reloadCounts()
  }
  return res
})

// section is the sidebar item of the page: a device page and the import
// belong to the device list.
const section = computed(() => {
  const name = String(route.name ?? '')
  return name === 'Device' || name === 'DeviceImport' ? 'Home' : name
})

watch(
  () => [shell.value, section.value, memberNav.value] as const,
  ([inShell]) => inShell && loadCounts(),
  { immediate: true },
)

const navItems = computed<SidebarItem[]>(() => {
  const item = (key: string, name: string, label: string, count?: number): SidebarItem => ({
    key,
    label,
    to: { name },
    count,
    active: section.value === name,
  })
  if (!memberNav.value) {
    return [
      item('organizations', 'Organizations', t('nav.organizations'), counts.value.organizations),
      item('admin-models', 'AdminDeviceModels', t('nav.adminModels')),
    ]
  }
  return [
    item('devices', 'Home', t('nav.devices'), counts.value.devices),
    item('groups', 'DeviceGroups', t('nav.groups'), counts.value.groups),
    item('models', 'DeviceModels', t('nav.models'), counts.value.models),
    item('integrations', 'Integrations', t('nav.integrations'), counts.value.integrations),
  ]
})

const workspace = computed(() => {
  if (adminView.viewed.value) {
    return adminView.viewed.value.name
  }
  return me.value?.organization?.name ?? t('nav.administration')
})

const userOrganization = computed(() => me.value?.organization?.name ?? t('nav.platformAdmin'))

// profileBanner asks a member to fill in the profile on every page but the
// profile page.
const profileBanner = computed(
  () => !!me.value && !me.value.is_admin && !me.value.profile.complete && route.name !== 'Profile',
)

async function exitAdminView() {
  adminView.exit()
  await router.push({ name: 'Organizations' })
}

async function signOut() {
  adminView.exit()
  await logout()
  await router.push({ name: 'Login' })
}
</script>

<template>
  <v-app>
    <div v-if="shell && me" class="flex h-screen flex-col">
      <PageBanner v-if="adminView.viewed.value" tone="amber" center data-test="admin-view-banner">
        <template #text>
          <i18n-t keypath="adminView.banner" tag="span" scope="global">
            <template #name>
              <b class="font-semibold">{{ adminView.viewed.value.name }}</b>
            </template>
          </i18n-t>
        </template>
        <button
          type="button"
          class="h-[22px] cursor-pointer rounded-[5px] border border-solid border-current bg-transparent px-[9px] font-sans text-caption font-medium text-inherit"
          data-test="admin-view-exit"
          @click="exitAdminView"
        >
          {{ $t('adminView.exit') }}
        </button>
      </PageBanner>

      <div class="flex min-h-0 flex-1">
        <AppSidebar
          :items="navItems"
          :workspace="workspace"
          :login="me.login"
          :organization="userOrganization"
          :profile="me.is_admin ? undefined : { name: 'Profile' }"
          @logout="signOut"
        />
        <main class="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-auto">
          <PageBanner v-if="profileBanner" tone="acc" data-test="profile-banner">
            <template #text>{{ $t('profile.banner') }}</template>
            <UiButton
              variant="primary"
              size="sm"
              :to="{ name: 'Profile' }"
              data-test="profile-banner-open"
            >
              {{ $t('profile.fill') }}
            </UiButton>
          </PageBanner>
          <router-view />
        </main>
      </div>
    </div>
    <router-view v-else />
    <AppToast />
  </v-app>
</template>
