import { describe, expect, it } from 'vitest'

import { mountApp } from '@/lib/testing'

import UiSegmented from './Segmented.vue'

const options = [
  { value: 7, label: '7' },
  { value: 30, label: '30' },
  { value: 90, label: '90' },
]

describe('UiSegmented', () => {
  it('lets Tab reach only the chosen option, and the arrows choose', async () => {
    const wrapper = mountApp(UiSegmented, {
      props: { options, modelValue: 30 },
      attachTo: document.body,
    })
    const tabs = () =>
      [...document.querySelectorAll('[role="radio"]')].map((b) => b.getAttribute('tabindex'))
    // press sends a key and takes the chosen value back, as v-model does.
    const press = async (key: string) => {
      await wrapper.get('[role="radiogroup"]').trigger('keydown', { key })
      const chosen = wrapper.emitted('update:modelValue')!.at(-1)![0] as number
      await wrapper.setProps({ modelValue: chosen })
      return chosen
    }
    expect(tabs()).toEqual(['-1', '0', '-1'])

    expect(await press('ArrowRight')).toBe(90)
    expect(document.activeElement?.textContent?.trim()).toBe('90')
    expect(await press('ArrowRight')).toBe(7)
    expect(await press('End')).toBe(90)
    expect(await press('Home')).toBe(7)
    expect(tabs()).toEqual(['0', '-1', '-1'])
    wrapper.unmount()
  })
})
