import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { i18n } from '../i18n/index.js'

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  loadAll: vi.fn(),
  accounts: [],
  scheduled: [],
  saving: false,
  activeUser: { id: 1, name: 'Ada' },
  payScheduled: vi.fn(),
  createScheduled: vi.fn()
}))

vi.mock('../composables/useFinanceData.js', () => ({
  useFinanceData: () => ({
    accountsStore: {
      get accounts() {
        return mocks.accounts
      },
      availableTotal: 0,
      reserveTotal: 0,
      totalBalance: 0,
      ownBalance: () => 0,
      familyBalance: () => 0
    },
    transactionsStore: { transactions: [], sorted: [] },
    scheduledStore: {
      get scheduled() {
        return mocks.scheduled
      },
      get sorted() {
        return [...mocks.scheduled].sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      },
      get isEmpty() {
        return mocks.scheduled.length === 0
      },
      get saving() {
        return mocks.saving
      },
      load: vi.fn(),
      createScheduled: mocks.createScheduled,
      updateScheduled: vi.fn(),
      removeScheduled: vi.fn(async () => true),
      payScheduled: mocks.payScheduled
    },
    usersStore: { users: [] },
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
    useDialogs: () => ({ confirm: vi.fn(async () => true), alert: vi.fn(async () => undefined) })
  }
})

import ScheduledPage from '../views/ScheduledPage.vue'
import ScheduledDialog from '../components/ScheduledDialog.vue'
import PaymentDialog from '../components/PaymentDialog.vue'

const account = { id: 1, name: 'Checking', type: 'bank', parentId: null, isReserve: false }

const rent = {
  id: 7,
  name: 'Rent',
  approximateAmount: 800,
  frequency: 'monthly',
  dueDate: '2999-01-05',
  status: 'pending',
  type: 'debit',
  accountId: 1,
  ownerId: 1,
  payments: [
    { transactionId: 3, amount: 780, paidAt: '2026-01-05', dueDate: '2026-01-05' },
    { transactionId: 4, amount: 820, paidAt: '2026-02-05', dueDate: '2026-02-05' }
  ]
}

function mountPage() {
  return mount(ScheduledPage, { global: { plugins: [i18n] } })
}

describe('ScheduledPage', () => {
  beforeEach(() => {
    i18n.global.locale.value = 'en'
    mocks.accounts.length = 0
    mocks.scheduled.length = 0
    mocks.push.mockReset()
    mocks.payScheduled.mockReset()
  })

  it('renders cards and expands the details, payments and chart', async () => {
    mocks.accounts.push(account)
    mocks.scheduled.push(rent)

    const wrapper = mountPage()
    await flushPromises()

    const header = wrapper.find('.scheduled-card__header')
    expect(header.text()).toContain('Rent')
    expect(header.text()).toContain('800')
    expect(wrapper.find('.scheduled-card__body').exists()).toBe(false)

    await header.trigger('click')
    const body = wrapper.find('.scheduled-card__body')
    expect(body.text()).toContain('Last payments')
    expect(body.text()).toContain('820')
    expect(body.text()).toContain('Payment variation')
    expect(body.findComponent({ name: 'ZnChart' }).exists()).toBe(true)
  })

  it('opens the payment dialog from a card', async () => {
    mocks.accounts.push(account)
    mocks.scheduled.push(rent)

    const wrapper = mountPage()
    await flushPromises()

    await wrapper.find('.scheduled-card__header').trigger('click')
    const pay = wrapper.findAll('.scheduled-card__body button').find((button) =>
      button.text().includes('Pay')
    )
    expect(pay).toBeTruthy()

    await pay.trigger('click')
    const dialog = wrapper.findComponent(PaymentDialog)
    expect(dialog.props('modelValue')).toBe(true)
    expect(dialog.props('scheduled').name).toBe('Rent')
  })

  it('sends to accounts when a scheduled payment cannot be created yet', async () => {
    const wrapper = mountPage()
    await flushPromises()

    const empty = wrapper.find('.empty-state')
    expect(empty.text()).toContain('No scheduled payments yet')
    expect(empty.text()).toContain('Create an account first')

    await empty.find('button').trigger('click')
    expect(mocks.push).toHaveBeenCalledWith('/accounts')
  })

  it('opens the creation dialog when accounts already exist', async () => {
    mocks.accounts.push(account)
    const wrapper = mountPage()
    await flushPromises()

    const empty = wrapper.find('.empty-state')
    expect(empty.text()).toContain('Schedule recurring payments')

    await empty.find('button').trigger('click')
    expect(wrapper.findComponent(ScheduledDialog).props('modelValue')).toBe(true)
  })
})
