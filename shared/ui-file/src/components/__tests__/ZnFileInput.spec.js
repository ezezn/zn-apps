import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ZnFileInput from '../ZnFileInput.vue'

describe('ZnFileInput', () => {
  beforeAll(() => {
    const prev = URL.createObjectURL.bind(URL)
    URL.createObjectURL = vi.fn(() => prev)
  })

  afterAll(() => { URL.createObjectURL = URL.createObjectURL.bind(URL) })

  const setFiles = (input, files) =>
    Object.defineProperty(input.element, 'files', { value: files, configurable: true })
  it('muestra el estado vacío y el botón de agregar', () => {
    const wrapper = mount(ZnFileInput, { props: { modelValue: null } })

    expect(wrapper.find('.zn-file-input__empty').exists()).toBe(true)
    expect(wrapper.text()).toContain('o elige desde el dispositivo')
  })

  it('emite un objeto al elegir un archivo único', async () => {
    const wrapper = mount(ZnFileInput, { props: { modelValue: null } })

    const input = wrapper.find('input[type="file"]')
    setFiles(input, [new File(['hola'], 'Nota.TXT', { type: 'text/plain' })])
    await input.trigger('change')
    await flushPromises()

    const value = wrapper.emitted('update:modelValue')?.[0]?.[0]
    expect(value).toMatchObject({
      name: 'Nota.TXT',
      mimeType: 'text/plain'
    })
    expect(URL.createObjectURL).toHaveBeenCalledWith(expect.any(File))
    expect(wrapper.emitted('change')?.[0]?.[0]).toEqual(value)
  })

  it('emite un array en modo múltiple y respeta accept', async () => {
    const wrapper = mount(ZnFileInput, {
      props: { modelValue: [], multiple: true, accept: 'image/*,.pdf' }
    })

    setFiles(wrapper.find('input[type="file"]'), [
      new File(['a'], 'a.png', { type: 'image/png' }),
      new File(['b'], 'b.pdf', { type: 'application/pdf' })
    ])
    await wrapper.find('input[type="file"]').trigger('change')
    await flushPromises()

    const value = wrapper.emitted('update:modelValue')?.[0]?.[0]
    expect(value).toHaveLength(2)
    expect(value.map((file) => file.name)).toEqual(['a.png', 'b.pdf'])

    const invalid = mount(ZnFileInput, {
      props: { modelValue: null, accept: 'image/*' }
    })
    setFiles(invalid.find('input[type="file"]'), [new File(['x'], 'nota.txt', { type: 'text/plain' })])
    await invalid.find('input[type="file"]').trigger('change')
    await flushPromises()

    expect(invalid.emitted('update:modelValue')).toBeUndefined()
    expect(invalid.emitted('reject')?.[0]?.[0]).toHaveLength(1)
  })

  it('agrega archivos soltados con drag & drop y descarta los no aceptados', async () => {
    const wrapper = mount(ZnFileInput, {
      props: { modelValue: [], multiple: true, accept: 'application/pdf' }
    })

    await wrapper.trigger('drop', {
      dataTransfer: {
        files: [
          new File(['d'], 'doc.pdf', { type: 'application/pdf' }),
          new File(['x'], 'x.txt', { type: 'text/plain' })
        ]
      }
    })
    await flushPromises()

    const value = wrapper.emitted('update:modelValue')?.[0]?.[0]
    expect(value).toHaveLength(1)
    expect(value[0].name).toBe('doc.pdf')
    expect(wrapper.emitted('reject')).toBeTruthy()
    expect(wrapper.classes()).not.toContain('zn-file-input--dragging')
  })

  it('con acciones sólo emite al guardar; cancelar restaura el valor', async () => {
    const wrapper = mount(ZnFileInput, {
      props: { modelValue: [], multiple: true, showActions: true }
    })

    const input = wrapper.find('input[type="file"]')
    setFiles(input, [new File(['a'], 'a.pdf', { type: 'application/pdf' })])
    await input.trigger('change')
    await flushPromises()

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.findAll('.zn-list-item')).toHaveLength(1)

    const buttons = wrapper.findAll('.zn-file-input__actions button')
    await buttons[1].trigger('click')
    expect(wrapper.emitted('save')?.[0]?.[0]).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toHaveLength(1)

    const cancelWrapper = mount(ZnFileInput, {
      props: { modelValue: [], multiple: true, showActions: true }
    })
    setFiles(cancelWrapper.find('input[type="file"]'), [new File(['b'], 'b.pdf', { type: 'application/pdf' })])
    await cancelWrapper.find('input[type="file"]').trigger('change')
    await flushPromises()
    await cancelWrapper.findAll('.zn-file-input__actions button')[0].trigger('click')

    expect(cancelWrapper.emitted('cancel')).toHaveLength(1)
    expect(cancelWrapper.find('.zn-file-input__empty').exists()).toBe(true)
  })

  it('renderiza grilla y permite quitar un archivo', async () => {
    const file = { url: '', mimeType: 'application/pdf', name: 'a.pdf' }
    const wrapper = mount(ZnFileInput, {
      props: { modelValue: [file], multiple: true, layout: 'grid' }
    })

    expect(wrapper.find('.zn-file-list__grid').exists()).toBe(true)

    await wrapper.find('.zn-file-list__remove').trigger('click')
    expect(wrapper.emitted('remove')?.[0]?.[0]).toEqual(file)
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual([])
  })
})
