import { describe, expect, it } from 'vitest'

import { newSequence } from './sequence'

describe('newSequence', () => {
  it('keeps only the newest request current', () => {
    const seq = newSequence()
    const first = seq.next()
    expect(first()).toBe(true)
    const second = seq.next()
    expect(first()).toBe(false)
    expect(second()).toBe(true)
  })
})
