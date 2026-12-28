/**
 * Esquema y valor compartidos por las demos de `ui-data-form`,
 * `ui-data-view` y `ui-data-editor`. Usar el mismo contrato en las tres
 * páginas demuestra que los datos pueden alternar entre las tres librerías
 * sin transformarse.
 */
/** Imágenes de ejemplo en data URL para los campos `file` (sin red). */
const DEMO_PHOTO =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

/** PDF mínimo de ejemplo para demostrar la descarga de una copia. */
const DEMO_PDF =
  'data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iajw8L1R5cGUvQ2F0YWxvZy9QYWdlcyAyIDAgUj4+ZW5kb2JqCjIgMCBvYmo8PC9UeXBlL1BhZ2VzL0tpZHNbMyAwIFJdL0NvdW50IDE+PmVuZG9iagozIDAgb2JqPDwvVHlwZS9QYWdlL1BhcmVudCAyIDAgUi9NZWRpYUJveFswIDAgMjAwIDEwMF0+PmVuZG9iagp0cmFpbGVyPDwvUm9vdCAxIDAgUj4+CiUlRU9GCg=='

export const dataDemoSchema = {
  sections: [
    {
      title: 'Cuenta',
      icon: 'person',
      layout: 2,
      fields: [
        {
          path: 'profile.name',
          type: 'text',
          label: 'Nombre',
          placeholder: 'Ada Lovelace',
          required: true
        },
        {
          path: 'profile.email',
          type: 'email',
          label: 'Correo',
          placeholder: 'ada@example.com'
        },
        {
          path: 'profile.role',
          type: 'select',
          label: 'Rol',
          options: [
            { value: 'admin', label: 'Administración' },
            { value: 'editor', label: 'Edición' },
            { value: 'viewer', label: 'Sólo lectura' }
          ]
        },
        {
          path: 'profile.joined',
          type: 'date',
          label: 'Fecha de alta'
        },
        {
          path: 'profile.salary',
          type: 'currency',
          label: 'Salario',
          description: 'Importe con código de moneda; se muestra con dos decimales.',
          currency: 'EUR',
          decimals: 2,
          showCode: true
        },
        {
          path: 'profile.bio',
          type: 'textarea',
          label: 'Biografía',
          description: 'Máximo 240 caracteres. Ocupa las 2 columnas de la sección.',
          rows: 3,
          maxlength: 240,
          span: 2
        },
        {
          path: 'profile.notes',
          type: 'richtext',
          label: 'Notas',
          description: 'Texto enriquecido almacenado como Markdown.',
          span: 2
        }
      ]
    },
    {
      title: 'Preferencias',
      icon: 'tune',
      collapsible: true,
      expanded: true,
      layout: 3,
      fields: [
        {
          path: 'preferences.notifications',
          type: 'switch',
          label: 'Notificaciones'
        },
        {
          path: 'preferences.theme',
          type: 'select',
          label: 'Tema',
          options: [
            { value: 'system', label: 'Sistema' },
            { value: 'light', label: 'Claro' },
            { value: 'dark', label: 'Oscuro' }
          ]
        },
        {
          path: 'preferences.dailyGoal',
          type: 'range',
          label: 'Meta diaria (min)',
          min: 0,
          max: 120,
          step: 15,
          showTicks: true
        },
        {
          path: 'preferences.weeklyHours',
          type: 'number',
          label: 'Horas semanales',
          hint: 'Entre 1 y 40',
          placeholder: '32',
          min: 1,
          max: 40,
          step: 1
        },
        {
          path: 'preferences.tags',
          type: 'multi-select',
          label: 'Etiquetas',
          options: ['Diseño', 'Código', 'Investigación', 'Equipo']
        },
        {
          path: 'preferences.keywords',
          type: 'list',
          label: 'Palabras clave',
          description: 'Escribe un valor y pulsa Enter para añadirlo como chip.',
          placeholder: 'Nueva palabra clave'
        }
      ]
    },
    {
      title: 'Sistema',
      icon: 'lock',
      layout: 2,
      fields: [
        {
          path: 'system.id',
          type: 'text',
          label: 'Identificador',
          disabled: true
        },
        {
          path: 'system.internalNote',
          type: 'text',
          label: 'Nota interna',
          hidden: true,
          default: 'Sólo visible en el JSON'
        }
      ]
    },
    {
      title: 'Archivos',
      icon: 'attach_file',
      layout: 2,
      fields: [
        {
          path: 'assets.avatar',
          type: 'file',
          label: 'Foto de perfil',
          description: 'Un archivo en vista de lista; se guarda como data URL.',
          accept: 'image/*',
          preview: true
        },
        {
          path: 'assets.attachments',
          type: 'file',
          label: 'Adjuntos',
          description: 'Varios archivos en grilla con descarga opcional de una copia.',
          multiple: true,
          layout: 'grid',
          downloadable: true,
          accept: '.pdf,.png,.txt'
        }
      ]
    }
  ]
}

export const dataDemoValue = {
  profile: {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    role: 'admin',
    joined: '2026-01-15',
    salary: { amount: 4500.5, currency: 'EUR' },
    bio: 'Matemática y escritora. Primera programadora de la historia.',
    notes: '## Notas\n\nTexto **enriquecido** con *énfasis*, <u>subrayado</u> y ~~tachado~~.\n\n| Campo | Valor |\n| --- | :---: |\n| Estado | **Activo** |\n| Rol | Editor |'
  },
  preferences: {
    notifications: true,
    theme: 'system',
    dailyGoal: 45,
    weeklyHours: 32,
    tags: ['Diseño', 'Código'],
    keywords: ['Material 3', 'chips']
  },
  system: {
    id: 'usr-001'
  },
  assets: {
    avatar: {
      url: DEMO_PHOTO,
      mimeType: 'image/png',
      name: 'avatar.png',
      size: 2048
    },
    attachments: [
      {
        url: DEMO_PDF,
        mimeType: 'application/pdf',
        name: 'informe.pdf',
        size: 34816
      },
      {
        url: DEMO_PHOTO,
        mimeType: 'image/png',
        name: 'captura.png',
        size: 2048
      }
    ]
  }
}
