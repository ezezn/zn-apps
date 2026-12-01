import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { ZnDataForm } from '@zn-apps/ui-data-form'
import { i18n } from '../i18n/index.js'
import UserDialog from '../components/UserDialog.vue'

const baseUser = { name: 'Ada', email: 'ada@example.com', avatar: 'person' }

function mountDialog(props = {}) {
  return mount(UserDialog, {
    props: { modelValue: true, user: null, saving: false, ...props },
    global: { plugins: [i18n] }
  })
}

async function save(wrapper, value = baseUser) {
  wrapper.findComponent(ZnDataForm).vm.$emit('save', value)
  await wrapper.vm.$nextTick()
}

describe('UserDialog passwords', () => {
  beforeEach(() => {
    i18n.global.locale.value = 'en'
  })

  it('submits a user without password when the fields are left blank', async () => {
    const wrapper = mountDialog()
    await save(wrapper)

    const payload = wrapper.emitted('submit')?.[0]?.[0]
    expect(payload).toMatchObject({ name: 'Ada', email: 'ada@example.com', password: '' })
    expect(payload).not.toHaveProperty('passwordHash')
  })

  it('submits the clear password for the repository to hash', async () => {
    const wrapper = mountDialog()
    const inputs = wrapper.findAll('input[type="password"]')
    expect(inputs).toHaveLength(2)

    await inputs[0].setValue('s3cret!')
    await inputs[1].setValue('s3cret!')
    await save(wrapper)

    const payload = wrapper.emitted('submit')?.[0]?.[0]
    expect(payload.password).toBe('s3cret!')
    expect(payload).not.toHaveProperty('passwordHash')
  })

  it('blocks mismatched passwords', async () => {
    const wrapper = mountDialog()
    const inputs = wrapper.findAll('input[type="password"]')

    await inputs[0].setValue('s3cret!')
    await inputs[1].setValue('s3cret?')
    await save(wrapper)

    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(wrapper.text()).toContain('The passwords do not match.')
  })

  it('blocks passwords below the minimum length', async () => {
    const wrapper = mountDialog()
    const inputs = wrapper.findAll('input[type="password"]')

    await inputs[0].setValue('abc')
    await inputs[1].setValue('abc')
    await save(wrapper)

    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(wrapper.text()).toContain('Use at least 4 characters.')
  })

  it('keeps the stored password when editing and leaving it blank', async () => {
    const wrapper = mountDialog({
      user: {
        id: 3,
        ...baseUser,
        passwordHash: 'a'.repeat(64),
        passwordSalt: 'b'.repeat(32),
        passwordIterations: 210000,
        passwordAlgorithm: 'PBKDF2-SHA256'
      }
    })

    expect(wrapper.text()).toContain('This user already has a password.')
    await save(wrapper)

    const payload = wrapper.emitted('submit')?.[0]?.[0]
    expect(payload.password).toBe('')
    expect(payload).not.toHaveProperty('passwordHash')
    expect(payload).not.toHaveProperty('passwordSalt')
  })
})
