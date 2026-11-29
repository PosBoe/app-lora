import { api } from '@/lib/api'

// NavCounts are the counts that the sidebar shows next to the member pages.
export interface NavCounts {
  devices: number
  groups: number
  models: number
  integrations: number
}

// fetchNavCounts asks for the size of each member list. The device list
// answers its total with one row.
export async function fetchNavCounts(): Promise<NavCounts> {
  const [devices, groups, models, integrations] = await Promise.all([
    api.get<{ total: number }>('/devices', { params: { per_page: 1 } }),
    api.get<{ device_groups: unknown[] }>('/device-groups'),
    api.get<{ device_models: unknown[] }>('/device-models'),
    api.get<{ integrations: unknown[] }>('/integrations'),
  ])
  return {
    devices: devices.data.total,
    groups: groups.data.device_groups.length,
    models: models.data.device_models.length,
    integrations: integrations.data.integrations.length,
  }
}
