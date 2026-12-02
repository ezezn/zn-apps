import { FieldTypes } from '@zn-apps/ui-data-core'
import { TRANSACTION_TYPES } from '../helpers/transactions.js'
import { accountOptions } from '../helpers/accounts.js'

/**
 * Shared by the create/edit dialog. `type` decides which account fields are
 * visible; `lockedType` / `lockedAccountId` implement the parameter pattern
 * (hide and disable the redundant control).
 */
export function transactionFormSchema({
  t,
  errors = {},
  accounts = [],
  type = TRANSACTION_TYPES.DEBIT,
  lockedType = null,
  lockedAccountId = null,
  showExchangeRate = false,
  originCurrency = null,
  destinationCurrency = null
}) {
  const transfer = type === TRANSACTION_TYPES.TRANSFER
  const options = accountOptions(accounts)
  const noAccounts = accounts.length === 0
  const accountHint = noAccounts ? t('accounts.noneHint') : undefined

  return {
    variant: 'outlined',
    sections: [
      {
        layout: 2,
        fields: [
          {
            path: 'type',
            type: FieldTypes.SELECT,
            label: t('transactions.type'),
            required: true,
            disabled: Boolean(lockedType),
            options: [
              { value: TRANSACTION_TYPES.DEBIT, label: t('types.debit') },
              { value: TRANSACTION_TYPES.CREDIT, label: t('types.credit') },
              { value: TRANSACTION_TYPES.TRANSFER, label: t('types.transfer') }
            ]
          },
          {
            path: 'amount',
            type: FieldTypes.NUMBER,
            label: t('transactions.amount'),
            required: true,
            min: 0.01,
            step: 0.01,
            error: errors.amount
          },
          {
            path: 'date',
            type: FieldTypes.DATE,
            label: t('transactions.date'),
            required: true,
            error: errors.date
          },
          {
            path: 'reference',
            type: FieldTypes.TEXT,
            label: t('transactions.reference'),
            maxlength: 60
          },
          {
            path: 'accountId',
            type: FieldTypes.SELECT,
            label: t('transactions.account'),
            required: !transfer,
            hidden: transfer,
            disabled: Boolean(lockedAccountId) || noAccounts,
            description: accountHint,
            error: errors.accountId,
            options
          },
          {
            path: 'originAccountId',
            type: FieldTypes.SELECT,
            label: t('transactions.originAccount'),
            required: transfer,
            hidden: !transfer,
            disabled: noAccounts,
            description: accountHint,
            error: errors.originAccountId,
            options
          },
          {
            path: 'destinationAccountId',
            type: FieldTypes.SELECT,
            label: t('transactions.destinationAccount'),
            required: transfer,
            hidden: !transfer,
            disabled: noAccounts,
            description: accountHint,
            error: errors.destinationAccountId,
            options
          },
          {
            path: 'exchangeRate',
            type: FieldTypes.NUMBER,
            label: t('transactions.exchangeRate'),
            required: true,
            min: 0.000001,
            step: 0.000001,
            hidden: !showExchangeRate,
            description: t('transactions.exchangeRateHint', {
              origin: originCurrency || '',
              destination: destinationCurrency || ''
            }),
            error: errors.exchangeRate
          },
          {
            path: 'description',
            type: FieldTypes.TEXTAREA,
            label: t('transactions.description'),
            required: true,
            rows: 3,
            maxlength: 500,
            span: 2,
            error: errors.description
          }
        ]
      }
    ]
  }
}
