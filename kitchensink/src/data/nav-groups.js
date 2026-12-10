/**
 * Definición de los grupos de navegación del menú maestro.
 *
 * Cada grupo corresponde a una librería del monorepo y contiene
 * subsecciones colapsables que agrupan sus vistas de demostración.
 */
export const navGroups = [
  {
    key: 'ui-core',
    label: '@zn-apps/ui-core',
    icon: 'widgets',
    sections: [
      {
        key: 'navigation',
        label: 'Navegación',
        items: [
          { key: 'tabs', label: 'Pestañas (ZnTabs)', to: '/tabs' },
          {
            key: 'navigation-layout',
            label: 'Layout maestro (ZnMasterSlaveLayout)',
            to: '/navigation-layout'
          }
        ]
      },
      {
        key: 'layout',
        label: 'Layout',
        items: [
          { key: 'layout', label: 'Layout (ZnBox / ZnRow)', to: '/layout' },
          { key: 'sections', label: 'Secciones (ZnSection)', to: '/sections' },
          { key: 'screen', label: 'Pantallas (ZnScreen)', to: '/screen' }
        ]
      },
      {
        key: 'controls',
        label: 'Controles',
        items: [
          { key: 'buttons', label: 'Botones (ZnButton)', to: '/buttons' },
          { key: 'cards', label: 'Tarjetas (ZnCard)', to: '/cards' },
          { key: 'colors', label: 'Colores y esquemas dinámicos', to: '/colors' },
          { key: 'switches', label: 'Selectores (ZnSwitch)', to: '/switches' },
          { key: 'dialogs', label: 'Diálogos (ZnDialog)', to: '/dialogs' }
        ]
      },
      {
        key: 'input',
        label: 'Entradas de datos',
        items: [
          { key: 'inputs', label: 'Resumen de entradas', to: '/inputs' },
          { key: 'input-text', label: 'Texto (ZnSingleLineText)', to: '/inputs/text' },
          { key: 'input-multiline', label: 'Multilínea (ZnMultilineText)', to: '/inputs/multiline' },
          { key: 'input-email', label: 'Email (ZnEmailInput)', to: '/inputs/email' },
          { key: 'input-phone', label: 'Teléfono (ZnPhoneInput)', to: '/inputs/phone' },
          { key: 'input-number', label: 'Número (ZnNumberInput)', to: '/inputs/number' },
          { key: 'input-date', label: 'Fecha (ZnDateInput)', to: '/inputs/date' },
          { key: 'input-time', label: 'Hora (ZnTimeInput)', to: '/inputs/time' },
          { key: 'input-datetime', label: 'Fecha y hora (ZnDateTimeInput)', to: '/inputs/datetime' },
          { key: 'input-select', label: 'Select (ZnSelect)', to: '/inputs/select' },
          { key: 'input-chip', label: 'Chips (ZnChip)', to: '/inputs/chip' },
          { key: 'input-range', label: 'Rango numérico (ZnRangeInput)', to: '/inputs/range' },
          { key: 'input-date-range', label: 'Rango de fechas (ZnDateRangeInput)', to: '/inputs/date-range' },
          { key: 'input-time-range', label: 'Rango de horas (ZnTimeRangeInput)', to: '/inputs/time-range' },
          { key: 'input-datetime-range', label: 'Rango fecha-hora (ZnDateTimeRangeInput)', to: '/inputs/datetime-range' }
        ]
      },
      {
        key: 'resources',
        label: 'Recursos y utilidades',
        items: [
          { key: 'icons', label: 'Iconos (ZnIcon)', to: '/icons' },
          { key: 'avatar', label: 'Avatares (ZnAvatar)', to: '/avatar' },
          { key: 'files', label: 'Archivos (ui-file)', to: '/files' },
          { key: 'lists', label: 'Listas (ZnList)', to: '/lists' },
          { key: 'legacy', label: 'Utilidades', to: '/legacy' }
        ]
      }
    ]
  },
  {
    key: 'ui-data',
    label: '@zn-apps/ui-data-*',
    icon: 'table_view',
    sections: [
      {
        key: 'data',
        label: 'Datos',
        items: [
          { key: 'data-core', label: 'Contrato y utilidades (ui-data-core)', to: '/data/core' },
          { key: 'data-form', label: 'Formularios (ui-data-form)', to: '/data/form' },
          { key: 'data-view', label: 'Presentación (ui-data-view)', to: '/data/view' },
          { key: 'data-editor', label: 'Editor por campo (ui-data-editor)', to: '/data/editor' },
          { key: 'data-grid', label: 'Grilla de datos (ui-data-grid)', to: '/data/grid' },
          { key: 'data-richtext', label: 'Texto enriquecido (ui-data-richtext)', to: '/data/richtext' },
          { key: 'data-charts', label: 'Gráficos SVG (ui-data-charts)', to: '/data/charts' },
          { key: 'data-charts-data', label: 'Datos y config de gráficos', to: '/data/charts-data' },
          { key: 'data-dashlets', label: 'Dashlets (ui-data-dashlet)', to: '/data/dashlets' },
          { key: 'data-dashlets-data', label: 'Datos y config de dashlets', to: '/data/dashlets-data' }
        ]
      }
    ]
  },
  {
    key: 'ui-calendar',
    label: '@zn-apps/ui-calendar',
    icon: 'calendar_month',
    sections: [
      {
        key: 'calendar',
        label: 'Calendario',
        items: [
          { key: 'calendar-month', label: 'Vista de mes (ZnCalendar)', to: '/calendar/month' },
          { key: 'calendar-range', label: 'Selección de rango', to: '/calendar/range' },
          { key: 'calendar-week', label: 'Vista de semana', to: '/calendar/week' },
          { key: 'calendar-day', label: 'Vista de día', to: '/calendar/day' }
        ]
      }
    ]
  },
  {
    key: 'ui-swiper',
    label: '@zn-apps/ui-swiper',
    icon: 'view_carousel',
    sections: [
      {
        key: 'swiper',
        label: 'Swiper',
        items: [
          { key: 'swiper', label: 'Swiper de contenido (ZnSwiper)', to: '/swiper' }
        ]
      }
    ]
  },
  {
    key: 'ui-media',
    label: '@zn-apps/ui-media',
    icon: 'image',
    sections: [
      {
        key: 'media',
        label: 'Imágenes',
        items: [
          { key: 'media-viewer', label: 'Visor de imágenes (ZnImageViewer)', to: '/media/viewer' },
          { key: 'media-cropper', label: 'Recorte de imágenes (ZnImageCropper)', to: '/media/cropper' }
        ]
      }
    ]
  },
  {
    key: 'ui-about',
    label: '@zn-apps/ui-about',
    icon: 'info',
    sections: [
      {
        key: 'about',
        label: 'Aplicación',
        items: [
          {
            key: 'about',
            label: 'Acerca de la app (ZnAbout)',
            to: '/about'
          }
        ]
      }
    ]
  },
  {
    key: 'settings-core',
    label: '@zn-apps/settings-core',
    icon: 'tune',
    sections: [
      {
        key: 'settings',
        label: 'Configuración',
        items: [
          {
            key: 'settings',
            label: 'Configuración (settings-core)',
            to: '/settings'
          }
        ]
      }
    ]
  },
  {
    key: 'pwa-integration',
    label: '@zn-apps/pwa-integration',
    icon: 'devices',
    sections: [
      {
        key: 'pwa-theme',
        label: 'Tema y barras',
        items: [
          {
            key: 'pwa-color-scheme',
            label: 'Esquema de color (useColorScheme)',
            to: '/pwa/color-scheme'
          },
          {
            key: 'pwa-bar-styling',
            label: 'Barras del sistema (usePwaMeta)',
            to: '/pwa/bar-styling'
          }
        ]
      },
      {
        key: 'pwa-install',
        label: 'Instalación',
        items: [
          {
            key: 'pwa-install',
            label: 'Instalación PWA (usePwaInstall)',
            to: '/pwa/install'
          }
        ]
      }
    ]
  }
]

/** Devuelve el grupo que contiene la ruta indicada (o null si no pertenece a ninguno). */
export function findGroupByPath(groups, path) {
  return (
    groups.find((group) =>
      group.sections.some((section) => section.items.some((item) => item.to === path))
    ) || null
  )
}
