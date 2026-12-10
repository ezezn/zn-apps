import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { i18n } from '../i18n/index.js'

const mocks = vi.hoisted(() => ({
  loadAll: vi.fn(),
  clearActiveUser: vi.fn(),
  confirm: vi.fn(async () => true),
  exportAll: vi.fn(),
  restoreAll: vi.fn(),
  downloadJson: vi.fn(),
  users: [{ id: 1, name: 'Ada', email: 'ada@example.com', avatar: 'person' }]
}))

vi.mock('../composables/useFinanceData.js', () => ({
  useFinanceData: () => ({
    usersStore: {
      get users() {
        return mocks.users
      },
      get sortedUsers() {
        return mocks.users
      },
      saving: false,
      load: vi.fn(),
      createUser: vi.fn(),
      updateUser: vi.fn(),
      removeUser: vi.fn()
    },
    accountsStore: { accounts: [] },
    transactionsStore: { transactions: [] },
    scheduledStore: { scheduled: [] },
    loadAll: mocks.loadAll
  })
}))

vi.mock('../composables/useActiveUser.js', () => ({
  useActiveUser: () => ({
    activeUser: { id: 1, name: 'Ada', email: 'ada@example.com', avatar: 'person' },
    clearActiveUser: mocks.clearActiveUser
  })
}))

vi.mock('../composables/useAppLocale.js', () => ({
  useAppLocale: () => ({
    useSystem: true,
    locale: 'en',
    setUseSystem: vi.fn(),
    setLocale: vi.fn()
  })
}))

vi.mock('../composables/useAppTheme.js', () => ({
  useAppTheme: () => ({ preference: 'system', setPreference: vi.fn() })
}))

vi.mock('../composables/useMoney.js', () => ({
  useMoney: () => ({
    currency: 'USD',
    defaultCurrency: 'USD',
    currencyDisplay: 'code',
    money: (value) => `${Number(value || 0).toFixed(2)} USD`
  }),
  setCurrencyPreference: vi.fn(),
  setCurrencyDisplayPreference: vi.fn()
}))

vi.mock('../db/backupRepository.js', () => ({
  backupRepository: {
    exportAll: mocks.exportAll,
    restoreAll: mocks.restoreAll
  }
}))

vi.mock('../helpers/download.js', () => ({
  downloadJson: mocks.downloadJson,
  readFileText: (file) => file.text()
}))

vi.mock('@zn-apps/ui-core', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useDialogs: () => ({ confirm: mocks.confirm, alert: vi.fn(async () => undefined) })
  }
})

import SettingsPage from '../views/SettingsPage.vue'

const snapshot = {
  app: 'finanzes',
  version: 1,
  exportedAt: '2026-11-27T10:00:00.000Z',
  users: [{ id: 1, name: 'Ada' }],
  accounts: [{ id: 1, name: 'Checking' }],
  transactions: [],
  balances: [],
  scheduledTransactions: []
}

function mountPage() {
  return mount(SettingsPage, { global: { plugins: [i18n] } })
}

function findButton(wrapper, text) {
  return wrapper.findAll('button').find((button) => button.text().includes(text))
}

async function chooseFile(wrapper, content) {
  const input = wrapper.find('.settings-backup__input')
  const file = { name: 'backup.json', text: async () => content }
  Object.defineProperty(input.element, 'files', { value: [file], configurable: true })
  await input.trigger('change')
  await flushPromises()
}

describe('SettingsPage backup', () => {
  beforeEach(() => {
    i18n.global.locale.value = 'en'
    mocks.loadAll.mockReset()
    mocks.clearActiveUser.mockReset()
    mocks.confirm.mockReset()
    mocks.confirm.mockResolvedValue(true)
    mocks.exportAll.mockReset()
    mocks.restoreAll.mockReset()
    mocks.downloadJson.mockReset()
  })

  it('exports every collection as a dated JSON file', async () => {
    mocks.exportAll.mockResolvedValue(snapshot)
    const wrapper = mountPage()
    await flushPromises()

    await findButton(wrapper, 'Export backup').trigger('click')
    await flushPromises()

    expect(mocks.exportAll).toHaveBeenCalled()
    expect(mocks.downloadJson).toHaveBeenCalledWith(
      expect.stringMatching(/^finanzes-backup-\d{4}-\d{2}-\d{2}\.json$/),
      snapshot
    )
    expect(wrapper.find('.zn-alert').text()).toContain('1 users, 1 accounts and 0 transactions')
  })

  it('restores a backup after confirmation and locks the active user', async () => {
    mocks.restoreAll.mockResolvedValue({
      users: 1,
      accounts: 1,
      transactions: 0,
      balances: 0,
      scheduledTransactions: 0
    })
    const wrapper = mountPage()
    await flushPromises()

    await chooseFile(wrapper, JSON.stringify(snapshot))

    expect(mocks.confirm).toHaveBeenCalledWith(
      expect.stringContaining('This backup has 1 users'),
      expect.objectContaining({ title: 'Restore backup' })
    )
    expect(mocks.restoreAll).toHaveBeenCalledWith(expect.objectContaining({ app: 'finanzes' }))
    expect(mocks.clearActiveUser).toHaveBeenCalled()
    expect(mocks.loadAll).toHaveBeenCalledWith({ force: true })
    expect(wrapper.find('.zn-alert').text()).toContain('Backup restored')
  })

  it('does nothing when the restore is cancelled', async () => {
    mocks.confirm.mockResolvedValue(false)
    const wrapper = mountPage()
    await flushPromises()

    await chooseFile(wrapper, JSON.stringify(snapshot))

    expect(mocks.confirm).toHaveBeenCalled()
    expect(mocks.restoreAll).not.toHaveBeenCalled()
    expect(mocks.clearActiveUser).not.toHaveBeenCalled()
  })

  it('explains an invalid file without touching the data', async () => {
    const wrapper = mountPage()
    await flushPromises()

    await chooseFile(wrapper, '{not json')

    expect(mocks.confirm).not.toHaveBeenCalled()
    expect(mocks.restoreAll).not.toHaveBeenCalled()
    expect(wrapper.find('.zn-alert').text()).toContain('not valid JSON')
  })
})
