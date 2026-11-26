import { AxiosHeaders, type AxiosResponse } from 'axios'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { api } from '@/lib/api'
import { mountApp } from '@/lib/testing'
import { useSession, type Me } from '@/use/session'

import ProfilePage from './ProfilePage.vue'

function response(status: number, data: unknown): AxiosResponse {
  return { status, statusText: '', data, headers: {}, config: { headers: new AxiosHeaders() } }
}

const member: Me = {
  id: 1,
  login: 'apa',
  is_admin: false,
  password_temporary: false,
  language: 'ro',
  profile: { first_name: null, last_name: null, email: null, phone: null, complete: false },
  organization: { id: 7, name: 'Apă Canal' },
}

describe('ProfilePage', () => {
  beforeEach(async () => {
    vi.spyOn(api, 'post').mockResolvedValueOnce(response(200, member))
    await useSession().login('apa', 'password')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    useSession().forget()
  })

  it('marks each wrong field and sends nothing', async () => {
    const put = vi.spyOn(api, 'put')
    const wrapper = mountApp(ProfilePage)

    await wrapper.get('[data-test="email-input"]').setValue('ion@md')
    await wrapper.get('[data-test="phone-input"]').setValue('69-12')
    await wrapper.get('[data-test="profile-form"]').trigger('submit')

    const errors = wrapper.findAll('[data-test="field-error"]').map((w) => w.text())
    expect(errors).toEqual([
      'Introdu prenumele și numele.',
      'Format de email greșit.',
      'Numărul: +373 și 8 cifre.',
    ])
    expect(wrapper.get<HTMLInputElement>('[data-test="phone-input"]').element.value).toBe('6912')
    expect(put).not.toHaveBeenCalled()
  })

  it('saves the profile with the country code and says so', async () => {
    const saved = {
      ...member,
      profile: {
        first_name: 'Ion',
        last_name: 'Rusu',
        email: 'ion@apa.md',
        phone: '+37369123456',
        complete: true,
      },
    }
    const put = vi.spyOn(api, 'put').mockResolvedValue(response(200, saved))
    const wrapper = mountApp(ProfilePage)

    await wrapper.get('[data-test="first-name-input"]').setValue('Ion')
    await wrapper.get('[data-test="last-name-input"]').setValue('Rusu')
    await wrapper.get('[data-test="email-input"]').setValue('ion@apa.md')
    await wrapper.get('[data-test="phone-input"]').setValue('69123456')
    await wrapper.get('[data-test="profile-form"]').trigger('submit')
    await flushPromises()

    expect(put).toHaveBeenCalledWith('/auth/profile', {
      first_name: 'Ion',
      last_name: 'Rusu',
      email: 'ion@apa.md',
      phone: '+37369123456',
      language: 'ro',
    })
    expect(wrapper.get('[data-test="profile-status"]').text()).toBe('Profil completat')
    expect(useToast().message.value).toBe('Profilul a fost salvat')
  })

  it('keeps the unsaved contacts when the password changes', async () => {
    vi.spyOn(api, 'post').mockResolvedValue(response(204, ''))
    const wrapper = mountApp(ProfilePage)

    await wrapper.get('[data-test="email-input"]').setValue('nou@apa.md')
    await wrapper.get('[data-test="current-password-input"]').setValue('old-password')
    await wrapper.get('[data-test="new-password-input"]').setValue('new-password')
    await wrapper.get('[data-test="password-form"]').trigger('submit')
    await flushPromises()

    expect(useToast().message.value).toBe('Parola a fost schimbată')
    expect(wrapper.get<HTMLInputElement>('[data-test="email-input"]').element.value).toBe(
      'nou@apa.md',
    )
  })
})
