import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { i18n } from '../i18n/index.js'
import TransactionGrid from '../components/TransactionGrid.vue'

const accounts = [
  { id: 1, name: 'Checking', type: 'bank' },
  { id: 2, name: 'Savings', type: 'wallet' }
]

const transactions = [
  { id: 1, type: 'credit', amount: 100, date: '2026-01-01', description: 'Salary', accountId: 1 },
  { id: 2, type: 'debit', amount: 20, date: '2026-01-05', description: 'Groceries', accountId: 1 },
  {
    id: 3,
    type: 'transfer',
    amount: 30,
    date: '2026-01-03',
    description: 'Move to savings',
    originAccountId: 1,
    destinationAccountId: 2
  }
]

function mountGrid(props = {}) {
  i18n.global.locale.value = 'en'
  return mount(TransactionGrid, {
    props: { transactions, accounts, ...props },
    global: { plugins: [i18n] }
  })
}

describe('TransactionGrid', () => {
  it('shows the account context by default', () => {
    const wrapper = mountGrid()
    expect(wrapper.text()).toContain('Account')
    expect(wrapper.text()).toContain('Checking → Savings')
  })

  it('hides the redundant account column and filter in a locked context', () => {
    const wrapper = mountGrid({ lockedAccountId: 1 })
    expect(wrapper.text()).not.toContain('Checking → Savings')
    expect(wrapper.find('.zn-data-grid').text()).not.toContain('Account')
  })

  it('preselects the visible account filter', () => {
    const wrapper = mountGrid({ initialAccountId: 2 })
    const text = wrapper.text()
    expect(text).toContain('Move to savings')
    expect(text).not.toContain('Groceries')
  })
})
