import { FieldTypes } from '@zn-apps/ui-data-core'
import { accountOptions } from '../helpers/accounts.js'

export function paymentFormSchema({ t, errors = {}, accounts = [], transfer = false }) {
  const noAccounts = accounts.length === 0

  return {
    variant: 'outlined',
    sections: [
      {
        layout: 2,
        fields: [
          {
            path: 'amount',
            type: FieldTypes.NUMBER,
            label: t('scheduled.paymentAmount'),
            required: true,
            min: 0.01,
            step: 0.01,
            error: errors.amount
          },
          {
            path: 'date',
            type: FieldTypes.DATE,
            label: t('scheduled.paymentDate'),
            required: true,
            error: errors.date
          },
          {
            path: 'accountId',
            type: FieldTypes.SELECT,
            label: transfer ? t('scheduled.account') : t('scheduled.account'),
            required: true,
            disabled: noAccounts,
            description: noAccounts ? t('accounts.noneHint') : undefined,
            error: errors.accountId,
            options: accountOptions(accounts)
          }
        ]
      }
    ]
  }
}
