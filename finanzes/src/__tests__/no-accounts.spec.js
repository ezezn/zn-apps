import { describe, expect, it } from 'vitest'
import { i18n } from '../i18n/index.js'
import { transactionFormSchema } from '../data/transaction-schema.js'
import { scheduledFormSchema } from '../data/scheduled-schema.js'
import { paymentFormSchema } from '../data/payment-schema.js'
import { accountFormSchema } from '../data/account-schema.js'

const t = (...args) => i18n.global.t(...args)
const hint = 'There are no accounts yet. Create one to be able to choose it here.'

function field(schema, path) {
  return schema.sections[0].fields.find((entry) => entry.path === path)
}

describe('account selects without accounts', () => {
  it('disables every account field and explains why in the transaction form', () => {
    const schema = transactionFormSchema({ t, accounts: [], type: 'transfer' })

    for (const path of ['accountId', 'originAccountId', 'destinationAccountId']) {
      expect(field(schema, path)).toMatchObject({ disabled: true, description: hint })
    }
  })

  it('keeps the account fields enabled once an account exists', () => {
    const schema = transactionFormSchema({
      t,
      accounts: [{ id: 1, name: 'Checking' }],
      type: 'transfer'
    })

    for (const path of ['accountId', 'originAccountId', 'destinationAccountId']) {
      expect(field(schema, path).disabled).toBe(false)
      expect(field(schema, path).description).toBeUndefined()
    }
  })

  it('applies the same rule to scheduled payments, payment and parent account', () => {
    const scheduled = scheduledFormSchema({ t, accounts: [], type: 'transfer' })
    expect(field(scheduled, 'accountId')).toMatchObject({ disabled: true, description: hint })
    expect(field(scheduled, 'destinationAccountId')).toMatchObject({ disabled: true })

    const payment = paymentFormSchema({ t, accounts: [] })
    expect(field(payment, 'accountId')).toMatchObject({ disabled: true, description: hint })

    const account = accountFormSchema({ t, accounts: [], users: [{ id: 1, name: 'Ada' }] })
    expect(field(account, 'parentId')).toMatchObject({ disabled: true, description: hint })
  })
})
