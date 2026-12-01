import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { i18n } from '../i18n/index.js'

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  loadAll: vi.fn(),
  confirm: vi.fn(async () => true),
  accounts: [],
  transactions: [],
  users: [{ id: 1, name: 'Ada', email: 'ada@example.com' }],
  activeUser: { id: 1, name: 'Ada' },
  ownBalance: vi.fn((id) => (Number(id) === 2 ? 400 : 1000)),
  familyBalance: vi.fn(() => 1400)
}))

vi.mock('../composables/useFinanceData.js', () => ({
  useFinanceData: () => ({
    accountsStore: {
      get accounts() {
        return mocks.accounts
      },
      get isEmpty() {
        return mocks.accounts.length === 0
      },
      availableTotal: 1800,
      reserveTotal: 200,
      totalBalance: 2000,
      balances: [],
      saving: false,
      ownBalance: mocks.ownBalance,
      familyBalance: mocks.familyBalance,
      createAccount: vi.fn(),
      updateAccount: vi.fn(),
      removeAccount: vi.fn(async () => true)
    },
    transactionsStore: {
      get sorted() {
        return mocks.transactions
      }
    },
    scheduledStore: { scheduled: [], sorted: [] },
    usersStore: {
      get users() {
        return mocks.users
      }
    },
    loadAll: mocks.loadAll
  })
}))

vi.mock('../composables/useActiveUser.js', () => ({
  useActiveUser: () => ({ activeUser: mocks.activeUser })
}))

vi.mock('vue-router', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useRouter: () => ({ push: mocks.push }) }
})

vi.mock('@zn-apps/ui-core', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useDialogs: () => ({ confirm: mocks.confirm, alert: vi.fn(async () => undefined) })
  }
})

import AccountsPage from '../views/AccountsPage.vue'
import AccountDialog from '../components/AccountDialog.vue'

const primary = {
  id: 1,
  name: 'Checking',
  description: '',
  bankEntity: 'Bank',
  type: 'bank',
  logo: 'account_balance',
  parentId: null,
  isReserve: false,
  ownerId: 1
}

const child = {
  id: 2,
  name: 'Savings',
  description: '',
  bankEntity: '',
  type: 'wallet',
  logo: 'account_balance_wallet',
  parentId: 1,
  isReserve: false,
  ownerId: 1
}

function mountPage() {
  return mount(AccountsPage, { global: { plugins: [i18n] } })
}

describe('AccountsPage', () => {
  beforeEach(() => {
    i18n.global.locale.value = 'en'
    mocks.accounts.length = 0
    mocks.transactions.length = 0
    mocks.push.mockReset()
    mocks.ownBalance.mockClear()
    mocks.familyBalance.mockClear()
  })

  it('lists main accounts with their secondary accounts and balances', async () => {
    mocks.accounts.push(primary, child)
    const wrapper = mountPage()
    await flushPromises()

    const cards = wrapper.findAll('.account-card, .accounts-list .zn-card')
    expect(cards).toHaveLength(2)
    expect(wrapper.text()).toContain('Checking')
    expect(wrapper.text()).toContain('Savings')
    expect(wrapper.text()).toContain('Secondary of Checking')
    expect(wrapper.text()).toContain('Balance with secondary accounts')
    expect(wrapper.find('.empty-state').exists()).toBe(false)
  })

  it('expands one account at a time and shows its movements', async () => {
    mocks.accounts.push(primary, child)
    mocks.transactions.push(
      {
        id: 10,
        type: 'credit',
        amount: 500,
        date: '2026-02-01',
        description: 'Salary',
        accountId: 1
      },
      {
        id: 11,
        type: 'debit',
        amount: 30,
        date: '2026-01-30',
        description: 'Coffee',
        accountId: 1
      }
    )

    const wrapper = mountPage()
    await flushPromises()

    const headers = wrapper.findAll('.account-card__header')
    await headers[0].trigger('click')

    const body = wrapper.find('.account-card__body')
    expect(body.exists()).toBe(true)
    expect(body.text()).toContain('Salary')
    expect(body.text()).toContain('Coffee')

    await headers[1].trigger('click')
    expect(wrapper.findAll('.account-card__body')).toHaveLength(1)
    expect(wrapper.find('.account-card__body').text()).not.toContain('Salary')

    await headers[1].trigger('click')
    expect(wrapper.find('.account-card__body').exists()).toBe(false)
  })

  it('opens the transaction list filtered by the expanded account', async () => {
    mocks.accounts.push(primary)
    const wrapper = mountPage()
    await flushPromises()

    await wrapper.find('.account-card__header').trigger('click')
    const viewAll = wrapper.findAll('.account-card__body button').find((button) =>
      button.text().includes('View all')
    )
    expect(viewAll).toBeTruthy()
    await viewAll.trigger('click')

    expect(mocks.push).toHaveBeenCalledWith({
      path: '/transactions',
      query: { account: '1' }
    })
  })

  it('shows the empty state with a shortcut to the account dialog', async () => {
    const wrapper = mountPage()
    await flushPromises()

    const empty = wrapper.find('.empty-state')
    expect(empty.exists()).toBe(true)
    expect(empty.text()).toContain('No accounts yet')

    await empty.find('button').trigger('click')
    expect(wrapper.findComponent(AccountDialog).props('modelValue')).toBe(true)
  })
})
