export const messages = {
  en: {
    app: {
      title: 'Zhell',
      tagline: 'Local engine and runner for data-defined apps'
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      close: 'Close',
      delete: 'Delete',
      edit: 'Edit',
      add: 'Add',
      back: 'Back',
      home: 'Home',
      loading: 'Loading…',
      yes: 'Yes',
      no: 'No',
      emptyValue: '—',
      unknown: 'Unknown',
      sortAsc: 'Ascending',
      sortDesc: 'Descending',
      operatorLabels: {
        eq: 'Equals',
        neq: 'Not equals',
        contains: 'Contains',
        gt: 'Greater than',
        gte: 'Greater or equal',
        lt: 'Less than',
        lte: 'Less or equal',
        empty: 'Is empty',
        not_empty: 'Is not empty'
      },
      scopes: {
        public: 'Everyone',
        restricted: 'Specific users',
        owner: 'Creator only'
      },
      roles: {
        admin: 'Administrator',
        creator: 'Creator',
        user: 'User'
      },
      switchCollection: 'Switch collection',
      noOtherCollections: 'No other collections',
      dataActions: {
        read: 'Read',
        create: 'Create',
        update: 'Edit',
        delete: 'Delete'
      },
      fields: {
        id: 'ID',
        name: 'Name',
        createdAt: 'Created at',
        updatedAt: 'Updated at',
        createdBy: 'Created by'
      }
    },
    userMenu: {
      buttonLabel: 'User menu: {name}',
      switchUser: 'Change user',
      manageUsers: 'Create and manage users'
    },
    users: {
      switchTitle: 'Change user',
      switchHint: 'Choose the user that will use Zhell. Permissions are evaluated with their identifier.',
      manageTitle: 'Users',
      pageSubtitle: 'User administration',
      backHome: 'Back to Home',
      manageHint: 'Administrators create, edit roles and delete users. The role limits what each user can do; collection permissions still apply.',
      listTitle: 'Existing users',
      createTitle: 'Create user',
      id: 'User identifier',
      name: 'Display name',
      role: 'Role',
      add: 'Add user',
      remove: 'Remove user',
      removeMessage: 'Delete the user “{name}”?',
      roleHints: {
        admin: 'Manages users and creates collections',
        creator: 'Creates and uses collections per their permissions',
        user: 'Only uses collections permitted to them'
      },
      forbidden: 'Only an administrator can manage users.',
      lastAdmin: 'At least one administrator is required.',
      notFound: 'The user does not exist.'
    },
    errors: {
      required: 'This field is required',
      format: 'Invalid format',
      reserved: 'This value is reserved',
      taken: 'Already in use',
      duplicate: 'Duplicated value',
      invalid: 'Invalid value',
      missing: 'Missing required element',
      keyRequired: 'The key is required',
      keyFormat: 'Use lowercase letters, digits and underscores; start with a letter',
      keyReserved: 'The key is reserved for a predefined attribute',
      keyDuplicate: 'Another attribute already uses this key',
      labelRequired: 'The label is required',
      optionsRequired: 'Add at least one option',
      pattern: 'The value does not match the required pattern',
      email: 'Enter a valid email address',
      url: 'Enter a valid URL',
      phone: 'Enter a valid phone number',
      maxLength: 'The value is too long',
      integer: 'Enter a whole number',
      negative: 'Negative values are not allowed',
      min: 'The value is below the minimum',
      max: 'The value is above the maximum',
      hex: 'Enter a valid hexadecimal color (#RRGGBB)'
    },
    pwa: {
      installTitle: 'Install Zhell',
      installMessage: 'Install it on your device to open it quickly and use it offline.',
      updateTitle: 'Update available',
      updateMessage: 'A new version of Zhell is ready. Update now to get the latest fixes.',
      updateText: 'Update',
      dismissUpdate: 'Later'
    }
  },
  es: {
    app: {
      title: 'Zhell',
      tagline: 'Motor y ejecutor local de aplicaciones definidas por datos'
    },
    common: {
      save: 'Guardar',
      cancel: 'Cancelar',
      close: 'Cerrar',
      delete: 'Eliminar',
      edit: 'Editar',
      add: 'Agregar',
      back: 'Volver',
      home: 'Inicio',
      loading: 'Cargando…',
      yes: 'Sí',
      no: 'No',
      emptyValue: '—',
      unknown: 'Desconocido',
      sortAsc: 'Ascendente',
      sortDesc: 'Descendente',
      operatorLabels: {
        eq: 'Igual a',
        neq: 'Distinto de',
        contains: 'Contiene',
        gt: 'Mayor que',
        gte: 'Mayor o igual que',
        lt: 'Menor que',
        lte: 'Menor o igual que',
        empty: 'Está vacío',
        not_empty: 'No está vacío'
      },
      scopes: {
        public: 'Todos',
        restricted: 'Usuarios específicos',
        owner: 'Solo el creador'
      },
      roles: {
        admin: 'Administrador',
        creator: 'Creador',
        user: 'Usuario'
      },
      switchCollection: 'Cambiar de colección',
      noOtherCollections: 'No hay otras colecciones',
      dataActions: {
        read: 'Lectura',
        create: 'Creación',
        update: 'Edición',
        delete: 'Eliminación'
      },
      fields: {
        id: 'ID',
        name: 'Nombre',
        createdAt: 'Fecha de creación',
        updatedAt: 'Fecha de modificación',
        createdBy: 'Creador'
      }
    },
    userMenu: {
      buttonLabel: 'Menú de usuario: {name}',
      switchUser: 'Cambiar de usuario',
      manageUsers: 'Crear y gestionar usuarios'
    },
    users: {
      switchTitle: 'Cambiar de usuario',
      switchHint: 'Elige el usuario que usará Zhell. Los permisos se evalúan con su identificador.',
      manageTitle: 'Usuarios',
      pageSubtitle: 'Administración de usuarios',
      backHome: 'Volver al inicio',
      manageHint: 'Los administradores crean usuarios, editan roles y los eliminan. El rol limita lo que cada usuario puede hacer; los permisos de cada colección siguen aplicando.',
      listTitle: 'Usuarios existentes',
      createTitle: 'Crear usuario',
      id: 'Identificador de usuario',
      name: 'Nombre visible',
      role: 'Rol',
      add: 'Agregar usuario',
      remove: 'Eliminar usuario',
      removeMessage: '¿Eliminar al usuario “{name}”?',
      roleHints: {
        admin: 'Gestiona usuarios y crea colecciones',
        creator: 'Crea y usa colecciones según sus permisos',
        user: 'Sólo usa las colecciones permitidas'
      },
      forbidden: 'Sólo un administrador puede gestionar usuarios.',
      lastAdmin: 'Debe existir al menos un administrador.',
      notFound: 'El usuario no existe.'
    },
    errors: {
      required: 'Este campo es obligatorio',
      format: 'Formato inválido',
      reserved: 'Este valor está reservado',
      taken: 'Ya está en uso',
      duplicate: 'Valor duplicado',
      invalid: 'Valor inválido',
      missing: 'Falta un elemento obligatorio',
      keyRequired: 'La clave es obligatoria',
      keyFormat: 'Usa minúsculas, números y guiones bajos; debe empezar por una letra',
      keyReserved: 'La clave está reservada para un atributo predefinido',
      keyDuplicate: 'Otro atributo ya usa esta clave',
      labelRequired: 'La etiqueta es obligatoria',
      optionsRequired: 'Agrega al menos una opción',
      pattern: 'El valor no cumple el patrón requerido',
      email: 'Escribe un correo electrónico válido',
      url: 'Escribe una URL válida',
      phone: 'Escribe un teléfono válido',
      maxLength: 'El valor es demasiado largo',
      integer: 'Escribe un número entero',
      negative: 'No se permiten valores negativos',
      min: 'El valor es menor que el mínimo',
      max: 'El valor es mayor que el máximo',
      hex: 'Escribe un color hexadecimal válido (#RRGGBB)'
    },
    pwa: {
      installTitle: 'Instalar Zhell',
      installMessage: 'Instálala en tu dispositivo para abrirla rápido y usarla sin conexión.',
      updateTitle: 'Actualización disponible',
      updateMessage: 'Hay una nueva versión de Zhell. Actualiza para recibir las últimas mejoras.',
      updateText: 'Actualizar',
      dismissUpdate: 'Ahora no'
    }
  }
}
