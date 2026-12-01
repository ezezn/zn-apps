import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ZnColorInput from '../input/ZnColorInput.vue'

describe('ZnColorInput', () => {
  it('emits an uppercase hex from the native picker', async () => {
    const wrapper = mount(ZnColorInput, { props: { modelValue: '#6750A4' } })
    const picker = wrapper.find('input[type="color"]')

    picker.element.value = '#00ff00'
    await picker.trigger('input')

    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['#00FF00'])
  })

  it('does not emit invalid hex text', async () => {
    const wrapper = mount(ZnColorInput)
    const hex = wrapper.find('.zn-color-input__hex')

    await hex.setValue('#12')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await hex.setValue('#123abc')
    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['#123ABC'])
  })

  it('normalizes short hex and restores the model on blur', async () => {
    const wrapper = mount(ZnColorInput, { props: { modelValue: '#00695C' } })
    const hex = wrapper.find('.zn-color-input__hex')

    expect(hex.element.value).toBe('#00695C')

    await hex.setValue('#0a0')
    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['#00AA00'])

    await hex.trigger('blur')
    expect(hex.element.value).toBe('#00695C')
  })
})
