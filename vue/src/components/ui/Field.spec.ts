import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import { mountApp } from '@/lib/testing'

import UiField from './Field.vue'
import UiInput from './Input.vue'

describe('UiField', () => {
  it('names its error on the field inside it', async () => {
    const Form = defineComponent({
      props: { error: { type: String, default: undefined } },
      setup: (props) => () =>
        h(UiField, { label: 'Email', error: props.error }, () =>
          h(UiInput, { 'data-test': 'input', error: !!props.error }),
        ),
    })
    const wrapper = mountApp(Form)
    const input = () => wrapper.get('[data-test="input"]')
    expect(input().attributes('aria-describedby')).toBeUndefined()
    expect(input().attributes('aria-invalid')).toBeUndefined()

    await wrapper.setProps({ error: 'Format de email greșit.' })
    const id = input().attributes('aria-describedby')
    expect(id).toBeTruthy()
    expect(wrapper.get(`#${CSS.escape(id!)}`).text()).toBe('Format de email greșit.')
    expect(input().attributes('aria-invalid')).toBe('true')
  })
})
