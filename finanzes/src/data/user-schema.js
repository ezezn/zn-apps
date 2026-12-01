import { FieldTypes } from '@zn-apps/ui-data-core'

export function userFormSchema({ t, errors = {} }) {
  return {
    variant: 'outlined',
    sections: [
      {
        layout: 2,
        fields: [
          {
            path: 'name',
            type: FieldTypes.TEXT,
            label: t('users.name'),
            required: true,
            maxlength: 60,
            error: errors.name
          },
          {
            path: 'email',
            type: FieldTypes.EMAIL,
            label: t('users.email'),
            required: true,
            error: errors.email
          },
          {
            path: 'avatar',
            type: FieldTypes.TEXT,
            label: t('users.avatar'),
            description: t('users.avatarHint'),
            maxlength: 40
          }
        ]
      }
    ]
  }
}
