import { FieldTypes } from '@zn-apps/ui-data-core'
import { TRANSACTION_TYPES } from '../helpers/transactions.js'
import { FREQUENCY_VALUES, frequencyLabelKey } from '../helpers/scheduled.js'
import { accountOptions } from '../helpers/accounts.js'

export function scheduledFormSchema({
  t,
  errors = {},
  accounts = [],
  type = TRANSACTION_TYPES.DEBIT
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
            path: 'name',
            type: FieldTypes.TEXT,
            label: t('scheduled.name'),
            required: true,
            maxlength: 80,
            span: 2,
            error: errors.name
          },
          {
            path: 'approximateAmount',
            type: FieldTypes.NUMBER,
            label: t('scheduled.approximateAmount'),
            required: true,
            min: 0.01,
            step: 0.01,
            error: errors.approximateAmount
          },
          {
            path: 'frequency',
            type: FieldTypes.SELECT,
            label: t('scheduled.frequency'),
            required: true,
            error: errors.frequency,
            options: FREQUENCY_VALUES.map((value) => ({
              value,
              label: t(frequencyLabelKey(value))
            }))
          },
          {
            path: 'dueDate',
            type: FieldTypes.DATE,
            label: t('scheduled.dueDate'),
            required: true,
            error: errors.dueDate
          },
          {
            path: 'type',
            type: FieldTypes.SELECT,
            label: t('scheduled.type'),
            options: [
              { value: TRANSACTION_TYPES.DEBIT, label: t('types.debit') },
              { value: TRANSACTION_TYPES.CREDIT, label: t('types.credit') },
              { value: TRANSACTION_TYPES.TRANSFER, label: t('types.transfer') }
            ]
          },
          {
            path: 'accountId',
            type: FieldTypes.SELECT,
            label: transfer ? t('scheduled.account') : t('scheduled.account'),
            required: true,
            disabled: noAccounts,
            description: accountHint,
            error: errors.accountId,
            options
          },
          {
            path: 'destinationAccountId',
            type: FieldTypes.SELECT,
            label: t('scheduled.destinationAccount'),
            required: transfer,
            hidden: !transfer,
            disabled: noAccounts,
            description: accountHint,
            error: errors.destinationAccountId,
            options
          }
        ]
      }
    ]
  }
}
