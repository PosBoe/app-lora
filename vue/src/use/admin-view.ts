import { api } from '@/lib/api'

// ADMIN_VIEW_HEADER mirrors viewOrganizationHeader in core/guard.go. An admin
// request with it reads the named organization on a member route.
export const ADMIN_VIEW_HEADER = 'X-Organization-Id'

// ADMIN_VIEW_STORAGE_KEY is the sessionStorage key of the viewed
// organization, so a reload keeps the admin view of this tab.
export const ADMIN_VIEW_STORAGE_KEY = 'lora.adminView'

// ViewedOrganization is the organization that an admin reads.
export interface ViewedOrganization {
  id: number
  name: string
}

function readStored(): ViewedOrganization | null {
  try {
    const raw = sessionStorage.getItem(ADMIN_VIEW_STORAGE_KEY)
    const v = raw ? (JSON.parse(raw) as Partial<ViewedOrganization>) : null
    return v && typeof v.id === 'number' && typeof v.name === 'string'
      ? { id: v.id, name: v.name }
      : null
  } catch {
    return null
  }
}

// useAdminView is the admin view: the admin opens an organization and sees
// its pages as its users do, read-only. While `viewed` is set, every API
// request names the organization, and `readOnly` hides each control that
// changes data.
export const useAdminView = createGlobalState(() => {
  const viewed = shallowRef<ViewedOrganization | null>(readStored())
  const readOnly = computed(() => viewed.value !== null)

  api.interceptors.request.use((config) => {
    if (viewed.value) {
      config.headers.set(ADMIN_VIEW_HEADER, String(viewed.value.id))
    }
    return config
  })

  function open(org: ViewedOrganization) {
    viewed.value = { id: org.id, name: org.name }
    try {
      sessionStorage.setItem(ADMIN_VIEW_STORAGE_KEY, JSON.stringify(viewed.value))
    } catch {
      // Storage can be blocked; the view then ends on a reload.
    }
  }

  function exit() {
    viewed.value = null
    try {
      sessionStorage.removeItem(ADMIN_VIEW_STORAGE_KEY)
    } catch {
      // Nothing to clear.
    }
  }

  return { viewed, readOnly, open, exit }
})
