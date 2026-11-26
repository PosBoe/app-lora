import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'

import { mountApp } from '@/lib/testing'

import UiDialog from './Dialog.vue'

describe('UiDialog', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('takes its name from its title', async () => {
    const wrapper = mountApp(UiDialog, {
      props: { modelValue: true, title: 'Grup nou' },
      attachTo: document.body,
    })
    await flushPromises()

    const dialog = document.body.querySelector('[role="dialog"]')
    const id = dialog?.getAttribute('aria-labelledby')
    expect(id).toBeTruthy()
    expect(document.getElementById(id!)?.textContent).toBe('Grup nou')
    wrapper.unmount()
  })
})
