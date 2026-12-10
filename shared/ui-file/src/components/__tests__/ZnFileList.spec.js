import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ZnFileList from '../ZnFileList.vue'

const pdf = { url: '', mimeType: 'application/pdf', name: 'Informe.pdf', size: 2048 }
const image = {
  url: 'data:image/png;base64,AAA',
  mimeType: 'image/png',
  name: 'foto.png',
  size: 1024
}

afterEach(() => {
  delete window.showSaveFilePicker
  vi.unstubAllGlobals()
})

describe('ZnFileList', () => {
  it('muestra una fila por archivo con su icono y datos', () => {
    const wrapper = mount(ZnFileList, { props: { files: [pdf, image] } })

    const rows = wrapper.findAll('.zn-list-item')
    expect(rows).toHaveLength(2)
    expect(wrapper.text()).toContain('Informe.pdf')
    expect(wrapper.text()).toContain('2.0 kB')

    expect(rows[0].find('svg').exists()).toBe(true)
    expect(rows[1].find('img').attributes('src')).toBe(image.url)
  })

  it('emite click con el archivo elegido en lista y en grilla', async () => {
    const list = mount(ZnFileList, { props: { files: [pdf] } })
    await list.find('.zn-list-item').trigger('click')
    expect(list.emitted('click')?.[0]).toEqual([pdf])

    const grid = mount(ZnFileList, { props: { files: [pdf], layout: 'grid' } })
    await grid.find('.zn-file-list__tile').trigger('click')
    expect(grid.emitted('click')?.[0]).toEqual([pdf])
  })

  it('en grilla elimina desde la esquina y en lista desde la acción', async () => {
    const grid = mount(ZnFileList, {
      props: { files: [pdf, image], layout: 'grid', removable: true }
    })
    await grid.findAll('.zn-file-list__remove')[1].trigger('click')
    expect(grid.emitted('remove')?.[0]).toEqual([image, 1])
    expect(grid.emitted('click')).toBeUndefined()

    const list = mount(ZnFileList, { props: { files: [pdf], removable: true } })
    await list.find('.zn-list-item__action button').trigger('click')
    expect(list.emitted('remove')?.[0]).toEqual([pdf, 0])
    expect(list.emitted('click')).toBeUndefined()
  })

  it('en grilla descarga una copia desde la esquina cuando `downloadable`', async () => {
    const write = vi.fn()
    window.showSaveFilePicker = vi.fn(async () => ({
      createWritable: async () => ({ write, close: vi.fn() })
    }))
    vi.stubGlobal('fetch', async () => ({ blob: async () => new Blob(['x']) }))

    const grid = mount(ZnFileList, {
      props: { files: [pdf, image], layout: 'grid', downloadable: true }
    })

    expect(grid.findAll('.zn-file-list__download')).toHaveLength(2)
    await grid.findAll('.zn-file-list__download')[1].trigger('click')

    expect(grid.emitted('download')?.[0]).toEqual([image, 1])
    expect(grid.emitted('click')).toBeUndefined()
    expect(window.showSaveFilePicker).toHaveBeenCalledWith({ suggestedName: 'foto.png' })
    await vi.waitFor(() => expect(write).toHaveBeenCalledOnce())
  })

  it('en lista descarga desde la acción de la fila', async () => {
    window.showSaveFilePicker = vi.fn(async () => ({
      createWritable: async () => ({ write: vi.fn(), close: vi.fn() })
    }))
    vi.stubGlobal('fetch', async () => ({ blob: async () => new Blob(['x']) }))

    const list = mount(ZnFileList, { props: { files: [pdf], downloadable: true } })
    await list.find('.zn-list-item__action button').trigger('click')

    expect(list.emitted('download')?.[0]).toEqual([pdf, 0])
    expect(list.emitted('click')).toBeUndefined()
  })

  it('no muestra la descarga si no se habilita', () => {
    const grid = mount(ZnFileList, { props: { files: [pdf], layout: 'grid' } })
    expect(grid.find('.zn-file-list__download').exists()).toBe(false)
    const list = mount(ZnFileList, { props: { files: [pdf] } })
    expect(list.find('.zn-list-item__action').exists()).toBe(false)
  })

  it('puede desactivar las miniaturas', () => {
    const wrapper = mount(ZnFileList, { props: { files: [image], preview: false } })
    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('no renderiza nada sin archivos', () => {
    const wrapper = mount(ZnFileList, { props: { files: [] } })
    expect(wrapper.find('.zn-file-list').exists()).toBe(false)
  })
})
