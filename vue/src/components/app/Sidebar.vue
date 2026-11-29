<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

defineOptions({ name: 'AppSidebar' })

// AppSidebar is the 220px navigation of the app: the logo and the workspace,
// the pages with their counts, then the language, the theme, and the user
// button. The user button opens a menu with the profile (when `profile` is
// set) and the logout.
export interface SidebarItem {
  key: string
  label: string
  to: RouteLocationRaw
  count?: number
  active: boolean
}

defineProps<{
  items: SidebarItem[]
  workspace: string
  login: string
  organization: string
  profile?: RouteLocationRaw
}>()

const emit = defineEmits<{ logout: [] }>()

const { colorTheme, toggleColorTheme } = useColorTheme()
const menu = shallowRef(false)
</script>

<template>
  <nav
    class="box-border flex w-[220px] flex-shrink-0 flex-col border-r border-r-solid border-line bg-bg2"
    data-test="sidebar"
  >
    <div class="flex items-center gap-[9px] px-3.5 pb-3 pt-3.5">
      <div class="h-5 w-5 flex-shrink-0 rounded-[5px] bg-acc" aria-hidden="true" />
      <div class="min-w-0">
        <div class="font-semibold leading-[1.2]">{{ $t('app.name') }}</div>
        <div class="truncate text-chip text-fg3" data-test="workspace">{{ workspace }}</div>
      </div>
    </div>

    <div class="flex flex-col gap-px px-2 py-1">
      <router-link
        v-for="item in items"
        :key="item.key"
        :to="item.to"
        class="box-border flex h-[30px] items-center justify-between rounded-md px-2 text-body font-medium no-underline! hover:bg-bg3 hover:text-fg"
        :class="item.active ? 'bg-bg3 text-fg' : 'text-fg2'"
        :data-test="`nav-${item.key}`"
      >
        <span class="truncate">{{ item.label }}</span>
        <span v-if="item.count !== undefined" class="text-chip font-normal text-fg3">
          {{ item.count }}
        </span>
      </router-link>
    </div>

    <div class="flex-1" />

    <div class="flex items-center justify-between gap-2 px-3.5 py-2">
      <LanguageSwitch size="sm" />
      <UiButton
        variant="outline"
        size="xs"
        class="h-6! px-2! font-normal text-chip! text-fg2! hover:text-fg!"
        :title="$t('theme.title')"
        data-test="theme-toggle"
        @click="toggleColorTheme"
      >
        {{ $t(`theme.${colorTheme}`) }}
      </UiButton>
    </div>

    <v-menu v-model="menu" location="top start" offset="6">
      <template #activator="{ props: activator }">
        <button
          v-bind="activator"
          type="button"
          class="mx-2 mb-2.5 flex cursor-pointer items-center gap-[9px] rounded-md border-none bg-transparent p-1.5 text-left font-sans text-fg hover:bg-bg3"
          data-test="user-button"
        >
          <span
            class="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-acc-bg text-[11px] font-semibold text-acc-fg"
            aria-hidden="true"
          >
            {{ login.slice(0, 2).toUpperCase() }}
          </span>
          <span class="min-w-0">
            <span class="block text-note font-medium leading-[1.2]" data-test="user-login">
              {{ login }}
            </span>
            <span class="block truncate text-chip text-fg3">{{ organization }}</span>
          </span>
        </button>
      </template>

      <div
        class="box-border w-[220px] rounded-lg border border-solid border-line2 bg-bg2 p-1 text-fg shadow-pop"
        data-test="user-menu"
      >
        <div class="mb-1 border-b border-b-solid border-line px-2.5 pb-2.5 pt-2">
          <div class="font-medium">{{ login }}</div>
          <div class="text-caption text-fg3">{{ organization }}</div>
        </div>
        <router-link
          v-if="profile"
          :to="profile"
          class="box-border block h-[30px] rounded-[5px] px-2.5 leading-[30px] text-fg no-underline! hover:bg-bg3"
          data-test="menu-profile"
          @click="menu = false"
        >
          {{ $t('nav.profile') }}
        </router-link>
        <button
          type="button"
          class="box-border block h-[30px] w-full cursor-pointer rounded-[5px] border-none bg-transparent px-2.5 text-left font-sans text-body text-fg hover:bg-bg3"
          data-test="logout"
          @click="((menu = false), emit('logout'))"
        >
          {{ $t('app.logout') }}
        </button>
      </div>
    </v-menu>
  </nav>
</template>
