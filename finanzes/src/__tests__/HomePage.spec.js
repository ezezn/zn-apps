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
    vi.setSystemTime(new Date(2026, 5, 15))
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

  it('puts the total balance in the first slide of the summary swiper', async () => {
    mocks.accounts.push({ id: 1, name: 'Checking', type: 'bank', parentId: null, isReserve: false })
    mocks.accounts.push({ id: 2, name: 'Wallet', type: 'wallet', parentId: null, isReserve: false })

    const wrapper = mountHome()
    await flushPromises()

    const swiper = wrapper.findAll('.zn-swiper')[0]
    const slides = swiper.findAll('.zn-swiper__track > *')
    expect(slides).toHaveLength(6)
    expect(slides[0].text()).toContain('Total balance')
    expect(slides[1].text()).toContain('Available balance')
  })

  it('lists only this month payments and marks the paid ones', async () => {
    mocks.accounts.push({ id: 1, name: 'Checking' })
    mocks.scheduled.push(
      {
        id: 1,
        name: 'Rent',
        status: 'pending',
        dueDate: '2026-06-05',
        approximateAmount: 800,
        frequency: 'monthly',
        payments: []
      },
      {
        id: 2,
        name: 'Internet',
        status: 'pending',
        dueDate: '2026-06-20',
        approximateAmount: 50,
        frequency: 'monthly',
        payments: []
      },
      {
        id: 3,
        name: 'Netflix',
        status: 'pending',
        dueDate: '2026-07-02',
        approximateAmount: 15,
        frequency: 'monthly',
        payments: [{ transactionId: 9, amount: 15, paidAt: '2026-06-02', dueDate: '2026-06-02' }]
      },
      {
        id: 4,
        name: 'Gym',
        status: 'pending',
        dueDate: '2026-07-01',
        approximateAmount: 30,
        frequency: 'monthly',
        payments: []
      }
    )

    const wrapper = mountHome()
    await flushPromises()

    expect(wrapper.text()).toContain('Scheduled payments · this month')

    const alert = wrapper.find('.zn-alert')
    expect(alert.exists()).toBe(true)
    expect(alert.text()).toContain('There are 1 overdue scheduled payments')

    const cards = wrapper.findAll('.home-upcoming')
    expect(cards).toHaveLength(3)
    expect(cards[0].text()).toContain('Rent')
    expect(cards[0].text()).toContain('Overdue')
    expect(cards[1].text()).toContain('Internet')
    expect(cards[2].text()).toContain('Netflix')
    expect(cards[2].classes()).toContain('home-upcoming--paid')
    expect(cards[2].text()).toContain('Paid on')
    expect(wrapper.findAll('.home-upcoming').map((card) => card.text()).join(' ')).not.toContain('Gym')

    await cards[0].trigger('click')
    expect(mocks.push).toHaveBeenCalledWith('/scheduled')
  })

  it('explains that nothing is pending or paid when the month is empty', async () => {
    mocks.accounts.push({ id: 1, name: 'Checking' })
    mocks.scheduled.push({
      id: 1,
      name: 'Gym',
      status: 'pending',
      dueDate: '2026-08-01',
      approximateAmount: 30,
      frequency: 'monthly',
      payments: []
    })

    const wrapper = mountHome()
    await flushPromises()

    expect(wrapper.findAll('.home-upcoming')).toHaveLength(0)
    expect(
      wrapper.findAll('.empty-state').some((state) => state.text().includes('No payments this month'))
    ).toBe(true)
  })
})
