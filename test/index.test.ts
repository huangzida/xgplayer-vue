import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { XGPlayer } from '../src'

describe('xGPlayer', () => {
  it('renders properly', () => {
    const wrapper = mount(XGPlayer, {
      props: {
        url: 'test.mp4',
      },
    })
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('.xg-player').exists()).toBe(true)
  })
})
