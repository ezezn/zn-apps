import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ZnDataView from '../ZnDataView.vue'

const schema = {
  sections: [
    {
      title: 'Cuenta',
      icon: 'person',
      layout: 2,
      fields: [
        { path: 'name', type: 'text', label: 'Nombre' },
        {
          path: 'role',
          type: 'select',
          label: 'Rol',
          options: [
            { value: 'admin', label: 'Administración' },
            { value: 'editor', label: 'Edición' }
          ]
        },
        { path: 'tags', type: 'multi-select', label: 'Etiquetas', options: ['Diseño', 'Código'] },
        { path: 'active', type: 'switch', label: 'Activo' },
        { path: 'note', type: 'text', label: 'Nota', hidden: true }
      ]
    },
    {
      title: 'Colapsada',
      collapsible: true,
      expanded: false,
      fields: [{ path: 'system.id', type: 'text', label: 'ID' }]
    }
  ]
}

const modelValue = {
  name: 'Ada Lovelace',
  role: 'admin',
  tags: ['Diseño', 'Código'],
  active: true,
  note: 'oculta',
  system: { id: 'usr-001' }
}

function fieldByLabel(wrapper, label) {
  return wrapper.findAll('.zn-view-field').find((field) => field.text().includes(label))
}

describe('ZnDataView', () => {
  it('renderiza etiquetas y valores formateados', () => {
    const wrapper = mount(ZnDataView, { props: { schema, modelValue } })

    expect(wrapper.text()).toContain('Cuenta')
    expect(fieldByLabel(wrapper, 'Nombre').text()).toContain('Ada Lovelace')
    expect(fieldByLabel(wrapper, 'Rol').text()).toContain('Administración')
    expect(fieldByLabel(wrapper, 'Etiquetas').findAll('.zn-chip')).toHaveLength(2)
    expect(fieldByLabel(wrapper, 'Etiquetas').text()).toContain('Diseño')
    expect(fieldByLabel(wrapper, 'Activo').text()).toContain('Yes')
  })

  it('respeta hidden, emptyText y los textos de booleanos', () => {
    const wrapper = mount(ZnDataView, {
      props: {
        schema,
        modelValue: { name: '', role: null, tags: [], active: false },
        emptyText: 'Sin dato',
        trueText: 'Activo',
        falseText: 'Inactivo'
      }
    })

    expect(wrapper.text()).not.toContain('Nota')
    expect(fieldByLabel(wrapper, 'Nombre').text()).toContain('Sin dato')
    expect(fieldByLabel(wrapper, 'Rol').text()).toContain('Sin dato')
    expect(fieldByLabel(wrapper, 'Activo').text()).toContain('Inactivo')
  })

  it('aplica el layout de columnas y el estado inicial colapsable', () => {
    const wrapper = mount(ZnDataView, { props: { schema, modelValue } })

    const firstContent = wrapper.findAll('.zn-section__content')[0]
    expect(firstContent.attributes('style')).toContain('--zn-grid-cols: 2')

    const details = wrapper.find('details')
    expect(details.exists()).toBe(true)
    expect(details.element.open).toBe(false)
  })

  it('presenta valores numéricos y su estado vacío', () => {
    const numberSchema = {
      sections: [{ fields: [{ path: 'qty', type: 'number', label: 'Cantidad' }] }]
    }

    const wrapper = mount(ZnDataView, {
      props: { schema: numberSchema, modelValue: { qty: 42 } }
    })
    expect(wrapper.text()).toContain('42')

    const empty = mount(ZnDataView, {
      props: { schema: numberSchema, modelValue: { qty: null } }
    })
    expect(empty.text()).toContain('—')
  })

  it('presenta multiselect y listas como chips que heredan el tamaño', () => {
    const listSchema = {
      sections: [
        {
          fields: [
            {
              path: 'tags',
              type: 'multi-select',
              label: 'Etiquetas',
              options: [{ value: 'd', label: 'Diseño' }, { value: 'c', label: 'Código' }]
            },
            { path: 'keywords', type: 'list', label: 'Palabras' }
          ]
        }
      ]
    }

    const wrapper = mount(ZnDataView, {
      props: {
        schema: listSchema,
        modelValue: { tags: ['d', 'c'], keywords: ['md3', 'chips'] },
        size: 'small'
      }
    })

    const chips = wrapper.findAll('.zn-chip')
    expect(chips).toHaveLength(4)
    expect(chips[0].classes()).toContain('zn-chip--input')
    expect(chips[0].classes()).toContain('zn-chip--small')
    expect(chips[0].text()).toBe('Diseño')
    expect(chips[2].text()).toBe('md3')

    const empty = mount(ZnDataView, {
      props: { schema: listSchema, modelValue: { tags: [], keywords: [] } }
    })
    expect(empty.findAll('.zn-chip')).toHaveLength(0)
    expect(empty.text()).toContain('—')
  })

  it('presenta el tipo color con su muestra y el hex en mayúsculas', () => {
    const colorSchema = {
      sections: [{ fields: [{ path: 'accent', type: 'color', label: 'Acento' }] }]
    }

    const wrapper = mount(ZnDataView, {
      props: { schema: colorSchema, modelValue: { accent: '#00695c' } }
    })

    const field = fieldByLabel(wrapper, 'Acento')
    expect(field.find('.zn-field-color__swatch').exists()).toBe(true)
    expect(field.find('.zn-field-color__hex').text()).toBe('#00695C')
  })

  it('presenta importes de moneda con formato', () => {
    const currencySchema = {
      sections: [
        { fields: [{ path: 'total', type: 'currency', label: 'Total', showCode: true }] }
      ]
    }

    const wrapper = mount(ZnDataView, {
      props: {
        schema: currencySchema,
        modelValue: { total: { amount: 1234.5, currency: 'EUR' } }
      }
    })

    expect(fieldByLabel(wrapper, 'Total').text()).toContain('€1,234.50 EUR')
  })

  it('presenta el tipo file con ZnFileList en lista y en grilla', () => {
    const fileSchema = {
      sections: [
        {
          fields: [
            { path: 'cv', type: 'file', label: 'CV' },
            {
              path: 'photos',
              type: 'file',
              label: 'Fotos',
              layout: 'grid',
              downloadable: true
            }
          ]
        }
      ]
    }

    const wrapper = mount(ZnDataView, {
      props: {
        schema: fileSchema,
        modelValue: {
          cv: { url: 'https://x/cv.pdf', mimeType: 'application/pdf', name: 'cv.pdf' },
          photos: [
            { url: 'data:image/png;base64,AAA', mimeType: 'image/png', name: 'foto.png' }
          ]
        }
      }
    })

    expect(wrapper.find('.zn-file-list--list.zn-field-file').exists()).toBe(true)
    expect(wrapper.text()).toContain('cv.pdf')

    const grid = wrapper.find('.zn-file-list--grid.zn-field-file')
    expect(grid.exists()).toBe(true)
    expect(grid.text()).toContain('foto.png')
    expect(grid.find('.zn-file-list__download').exists()).toBe(true)
  })

  it('aplica el tamaño de presentación y respeta el override del campo', () => {
    const wrapper = mount(ZnDataView, { props: { schema, modelValue, size: 'large' } })

    expect(wrapper.findAll('.zn-view-field--large')).toHaveLength(5)

    const fromSchema = mount(ZnDataView, {
      props: { schema: { ...schema, size: 'small' }, modelValue }
    })
    expect(fromSchema.findAll('.zn-view-field--small')).toHaveLength(5)

    const customSchema = {
      sections: [
        {
          size: 'small',
          fields: [
            { path: 'name', type: 'text', label: 'Nombre' },
            { path: 'role', type: 'select', label: 'Rol', size: 'large', options: [] }
          ]
        }
      ]
    }

    const mixed = mount(ZnDataView, {
      props: { schema: customSchema, modelValue, size: 'medium' }
    })

    const fields = mixed.findAll('.zn-view-field')
    expect(fields[0].classes()).toContain('zn-view-field--small')
    expect(fields[1].classes()).toContain('zn-view-field--large')
  })

  it('permite etiquetas en línea por vista y por campo', () => {
    const wrapper = mount(ZnDataView, {
      props: { schema, modelValue, labelPosition: 'inline' }
    })

    expect(wrapper.classes()).toContain('zn-data-view')
    expect(wrapper.findAll('.zn-view-field--inline').length).toBe(5)

    const customSchema = {
      sections: [
        {
          fields: [
            { path: 'name', type: 'text', label: 'Nombre' },
            { path: 'active', type: 'switch', label: 'Activo', labelPosition: 'top' }
          ]
        }
      ]
    }

    const mixed = mount(ZnDataView, {
      props: { schema: customSchema, modelValue, labelPosition: 'inline' }
    })

    const fields = mixed.findAll('.zn-view-field')
    expect(fields[0].classes()).toContain('zn-view-field--inline')
    expect(fields[1].classes()).not.toContain('zn-view-field--inline')
  })
})
