import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { i18n } from '../i18n/index.js'

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  loadAll: vi.fn(),
  accounts: [],
  transactions: [],
  scheduled: [],
  summary: { income: 250, expenses: 40, net: 210, total: 210, balanceByAccount: {}, series: [] },
  ownBalance: (id) => 0
}))

vi.mock('../composables/useFinanceData.js', () => ({
  useFinanceData: () => ({
    accountsStore: {
      get accounts() {
        return mocks.accounts
      },
      availableTotal: 1500,
      reserveTotal: 200,
      isEmpty: mocks.accounts.length === 0,
      ownBalance: mocks.ownBalance
    },
    transactionsStore: {
      get transactions() {
        return mocks.transactions
      },
      get sorted() {
        return mocks.transactions
      }
    },
    scheduledStore: {
      get scheduled() {
        return mocks.scheduled
      }
    },
    usersStore: { users: [] },
    loadAll: mocks.loadAll
  })
}))

vi.mock('../workers/balanceClient.js', () => ({
  runBalanceTask: vi.fn(async () => mocks.summary)
}))

vi.mock('vue-router', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useRouter: () => ({ push: mocks.push }) }
})

import HomePage from '../views/HomePage.vue'

function mountHome() {
  return mount(HomePage, { global: { plugins: [i18n] } })
}

describe('HomePage', () => {
  beforeEach(() => {
    i18n.global.locale.value = 'en'
    mocks.accounts.length = 0
    mocks.transactions.length = 0
    mocks.scheduled.length = 0
    mocks.push.mockReset()
    mocks.loadAll.mockReset()
  })

  it('offers a shortcut to create the first account when there are none', async () => {
    const wrapper = mountHome()
    await flushPromises()

    const empty = wrapper.find('.empty-state')
    expect(empty.exists()).toBe(true)
    expect(empty.text()).toContain('No accounts yet')
    expect(empty.text()).toContain('Create account')

    await empty.find('button').trigger('click')
    expect(mocks.push).toHaveBeenCalledWith('/accounts')
    expect(mocks.loadAll).toHaveBeenCalled()
  })

  it('uses the scheduled-payments empty state when accounts already exist', async () => {
    mocks.accounts.push({ id: 1, name: 'Checking' })
    const wrapper = mountHome()
    await flushPromises()

    const empty = wrapper
      .findAll('.empty-state')
      .find((state) => state.text().includes('No pending scheduled payments'))
    expect(empty).toBeDefined()
    expect(empty.text()).toContain('Schedule payment')

    await empty.find('button').trigger('click')
    expect(mocks.push).toHaveBeenCalledWith('/scheduled')
  })

  it('highlights overdue scheduled payments and lists the next ones', async () => {
    mocks.accounts.push({ id: 1, name: 'Checking' })
    mocks.scheduled.push(
      {
        id: 1,
        name: 'Rent',
        status: 'pending',
        dueDate: '2020-01-05',
        approximateAmount: 800,
        frequency: 'monthly'
      },
      {
        id: 2,
        name: 'Internet',
        status: 'pending',
        dueDate: '2999-01-05',
        approximateAmount: 50,
        frequency: 'monthly'
      }
    )

    const wrapper = mountHome()
    await flushPromises()

    const alert = wrapper.find('.zn-alert')
    expect(alert.exists()).toBe(true)
    expect(alert.text()).toContain('There are 1 overdue scheduled payments')

    const cards = wrapper.findAll('.home-upcoming')
    expect(cards).toHaveLength(2)
    expect(cards[0].text()).toContain('Rent')
    expect(cards[0].text()).toContain('Overdue')
    expect(
      wrapper.findAll('.empty-state').some((state) =>
        state.text().includes('No pending scheduled payments')
      )
    ).toBe(false)

    await cards[0].trigger('click')
    expect(mocks.push).toHaveBeenCalledWith('/scheduled')
  })
})
