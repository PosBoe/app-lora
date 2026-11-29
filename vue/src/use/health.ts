import { isAxiosError } from 'axios'

import { api } from '@/lib/api'

export interface Health {
  status: 'ok' | 'degraded'
  db: 'ok' | 'error'
  version: string
}

// useHealth loads GET /api/v1/health when the component mounts. The server
// answers 503 with a body when the database is down, so a 503 still sets
// `health`; only a transport failure sets `error`. httpStatus, ms, and
// checkedAt describe the last answer.
export function useHealth() {
  const health = shallowRef<Health>()
  const loading = shallowRef(false)
  const error = shallowRef('')
  const httpStatus = shallowRef(0)
  const ms = shallowRef(0)
  const checkedAt = shallowRef<Date>()

  async function reload() {
    loading.value = true
    error.value = ''
    const start = performance.now()
    try {
      const res = await api.get<Health>('/health')
      health.value = res.data
      httpStatus.value = res.status
    } catch (err) {
      if (isAxiosError<Health>(err) && err.response?.data?.status) {
        health.value = err.response.data
        httpStatus.value = err.response.status
      } else {
        health.value = undefined
        httpStatus.value = 0
        error.value = err instanceof Error ? err.message : String(err)
      }
    } finally {
      ms.value = Math.round(performance.now() - start)
      checkedAt.value = new Date()
      loading.value = false
    }
  }

  onMounted(reload)

  return { health, loading, error, httpStatus, ms, checkedAt, reload }
}
