import { FieldTypes } from '@zn-apps/ui-data-core'
import { ACCOUNT_TYPES, accountTypeLabelKey } from '../helpers/accounts.js'
import { CURRENCY_CODES } from '../helpers/currencies.js'
import { userLabel } from '../helpers/users.js'
import { userAvatarIcon, userAvatarSrc } from './avatars.js'

export function accountFormSchema({
  t,
  errors = {},
  users = [],
  accounts = [],
  account = null,
  defaultCurrency = 'USD'
}) {
  const noAccounts = accounts.length === 0
  const parentOptions = [
    { value: null, label: t('accounts.parentNone') },
    ...accounts
      .filter((entry) => !entry.parentId && entry.id !== account?.id)
      .map((entry) => ({ value: entry.id, label: entry.name }))
  ]

  return {
    variant: 'outlined',
    sections: [
      {
        layout: 2,
        fields: [
          {
            path: 'name',
            type: FieldTypes.TEXT,
            label: t('accounts.name'),
            required: true,
            maxlength: 60,
            error: errors.name
          },
          {
            path: 'type',
            type: FieldTypes.SELECT,
            label: t('accounts.type'),
            required: true,
            error: errors.type,
            options: Object.values(ACCOUNT_TYPES).map((value) => ({
              value,
              label: t(accountTypeLabelKey(value))
            }))
          },
          {
            path: 'bankEntity',
            type: FieldTypes.TEXT,
            label: t('accounts.bankEntity'),
            maxlength: 80
          },
          {
            path: 'currency',
            type: FieldTypes.SELECT,
            label: t('accounts.currency'),
            description: t('accounts.currencyHint', { currency: defaultCurrency }),
            options: [
              { value: null, label: t('accounts.currencyDefault', { currency: defaultCurrency }) },
              ...CURRENCY_CODES.map((value) => ({ value, label: value }))
            ]
          },
          {
            path: 'ownerId',
            type: FieldTypes.SELECT,
            label: t('accounts.owner'),
            required: true,
            // Cada opción muestra el avatar del usuario junto al nombre.
            options: users.map((user) => {
              const avatar = userAvatarSrc(user)
              return {
                value: user.id,
                label: userLabel(user),
                avatar,
                icon: avatar ? '' : userAvatarIcon(user)
              }
            })
          },
          {
            path: 'parentId',
            type: FieldTypes.SELECT,
            label: t('accounts.parent'),
            required: true,
            disabled: noAccounts,
            description: noAccounts ? t('accounts.noneHint') : undefined,
            error: errors.parentId,
            options: parentOptions
          },
          {
            path: 'isReserve',
            type: FieldTypes.SWITCH,
            label: t('accounts.reserve'),
            description: t('accounts.reserveHint')
          },
          {
            path: 'description',
            type: FieldTypes.TEXTAREA,
            label: t('accounts.description'),
            rows: 3,
            maxlength: 500,
            span: 2
          }
        ]
      }
    ]
  }
}
