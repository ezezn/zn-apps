export const demoViews = [
  {
    key: 'buttons', title: 'Botones', subtitle: 'Acciones y niveles de énfasis',
    sections: [{ title: 'Botones Material 3', content: 'Explora las variantes filled, tonal, elevated, outlined y text.' }]
  },
  {
    key: 'cards', title: 'Tarjetas (ZnCard)', subtitle: 'Contenedores para agrupar información y acciones',
    sections: [{ title: 'Tarjetas', content: 'Compara variantes, imágenes y contenido personalizado.' }]
  },
  {
    key: 'colors', title: 'Colores y esquemas dinámicos', subtitle: 'Tokens MD3 generados desde una semilla y heredados por componente',
    sections: [
      { title: 'Esquema por defecto', content: 'Tokens generados para las semillas por defecto en modo claro y oscuro.' },
      { title: 'Esquemas semánticos', content: 'Variantes success, warning, info, error, neutral y primary aplicadas a cards y controles.' },
      { title: 'Color personalizado', content: 'Genera un esquema propio con el selector de color y previsualiza los tokens y su contraste.' }
    ]
  },
  {
    key: 'switches', title: 'Selectores (ZnSwitch)', subtitle: 'Controles para activar o desactivar opciones',
    sections: [{ title: 'Selectores', content: 'Prueba etiquetas, estados y opciones visuales del interruptor.' }]
  },
  {
    key: 'inputs', title: 'Entradas de datos (Inputs)', subtitle: 'Campos de formulario MD3 basados en controles HTML nativos',
    sections: [{ title: 'Entradas de datos', content: 'Resumen: texto, correo, teléfono, fechas, horas, select simple/múltiple y rangos numéricos, de fecha, de hora y de fecha-hora.' }]
  },
  {
    key: 'input-text', title: 'Texto (ZnSingleLineText)', subtitle: 'Campo de una línea con variantes outlined y filled',
    sections: [{ title: 'ZnSingleLineText', content: 'Variantes MD3, estados, adornos laterales y etiqueta opcional.' }]
  },
  {
    key: 'input-multiline', title: 'Multilínea (ZnMultilineText)', subtitle: 'Área de texto con variantes MD3 y filas configurables',
    sections: [{ title: 'ZnMultilineText', content: 'Variantes outlined/filled, estados y redimensionado nativo.' }]
  },
  {
    key: 'input-email', title: 'Email (ZnEmailInput)', subtitle: 'Correo electrónico con validación de formato',
    sections: [{ title: 'ZnEmailInput', content: 'Variantes, error de validación, error externo y campo sin etiqueta.' }]
  },
  {
    key: 'input-phone', title: 'Teléfono (ZnPhoneInput)', subtitle: 'Número telefónico saneado con validación de dígitos',
    sections: [{ title: 'ZnPhoneInput', content: 'Variantes, saneamiento de caracteres y longitud mínima/máxima.' }]
  },
  {
    key: 'input-number', title: 'Número (ZnNumberInput)', subtitle: 'Campo numérico MD3 con min, max, step y validación de rango',
    sections: [{ title: 'ZnNumberInput', content: 'Variantes outlined y filled, tamaños MD3, validación de rango y estados.' }]
  },
  {
    key: 'input-date', title: 'Fecha (ZnDateInput)', subtitle: 'Selector de fecha nativo con etiqueta flotante',
    sections: [{ title: 'ZnDateInput', content: 'Variantes, límites min/max y estados.' }]
  },
  {
    key: 'input-time', title: 'Hora (ZnTimeInput)', subtitle: 'Selector de hora nativo con precisión configurable',
    sections: [{ title: 'ZnTimeInput', content: 'Variantes, step, límites horarios y estados.' }]
  },
  {
    key: 'input-datetime', title: 'Fecha y hora (ZnDateTimeInput)', subtitle: 'Selector datetime-local con etiqueta flotante',
    sections: [{ title: 'ZnDateTimeInput', content: 'Variantes, límites combinados y estados.' }]
  },
  {
    key: 'input-select', title: 'Select (ZnSelect)', subtitle: 'Menú desplegable simple y múltiple con scroll',
    sections: [{ title: 'ZnSelect', content: 'Variantes, maxVisibleItems, opciones deshabilitadas, chips y estados.' }]
  },
  {
    key: 'input-chip', title: 'Chips (ZnChip)', subtitle: 'Cuatro variantes MD3 para acciones, filtros, entradas y sugerencias',
    sections: [{ title: 'ZnChip', content: 'Variantes assist, filter, input y suggestion, con tamaños y estados.' }]
  },
  {
    key: 'input-range', title: 'Rango numérico (ZnRangeInput)', subtitle: 'Sliders continuo, discreto, centrado y de rango',
    sections: [{ title: 'ZnRangeInput', content: 'Todas las variantes MD3 de slider y sus estados.' }]
  },
  {
    key: 'input-date-range', title: 'Rango de fechas (ZnDateRangeInput)', subtitle: 'Par de fechas con límites cruzados',
    sections: [{ title: 'ZnDateRangeInput', content: 'Variantes, límites globales y detección de rango invertido.' }]
  },
  {
    key: 'input-time-range', title: 'Rango de horas (ZnTimeRangeInput)', subtitle: 'Par de horas con límites cruzados y precisión',
    sections: [{ title: 'ZnTimeRangeInput', content: 'Variantes, paso de 15 minutos y rango invertido.' }]
  },
  {
    key: 'input-datetime-range', title: 'Rango fecha-hora (ZnDateTimeRangeInput)', subtitle: 'Par de fechas-hora con límites cruzados',
    sections: [{ title: 'ZnDateTimeRangeInput', content: 'Variantes, límites globales y rango invertido.' }]
  },
  {
    key: 'data-core', title: 'Datos (ui-data-core)', subtitle: 'Rutas JSON, defaults de esquema y formato de valores',
    sections: [{ title: 'Utilidades compartidas', content: 'La base común de la familia ui-data-*: lectura/escritura de rutas anidadas, defaults y presentación.' }]
  },
  {
    key: 'data-form', title: 'Formularios (ui-data-form)', subtitle: 'Secciones declarativas, borrador y doble binding',
    sections: [{ title: 'ZnDataForm', content: 'Construye formularios desde un esquema y controla cuándo se confirma el valor.' }]
  },
  {
    key: 'data-view', title: 'Presentación (ui-data-view)', subtitle: 'El mismo esquema en modo de sólo lectura',
    sections: [{ title: 'ZnDataView', content: 'Secciones con etiquetas encima o en línea y valores formateados.' }]
  },
  {
    key: 'data-editor', title: 'Editor por campo (ui-data-editor)', subtitle: 'Presentación tipo vista con diálogo de edición',
    sections: [{ title: 'ZnDataEditor', content: 'Haz click en un valor para editarlo con el input de su tipo.' }]
  },
  {
    key: 'data-grid', title: 'Grilla de datos (ui-data-grid)', subtitle: 'Tabla paginada, filtros, orden y edición por celda',
    sections: [{ title: 'ZnDataGrid', content: 'Una tabla MD3 que compone filtros, orden y paginación, o los reparte en contenedores separados con useDataGrid.' }]
  },
  {
    key: 'data-richtext', title: 'Texto enriquecido (ui-data-richtext)', subtitle: 'Editor WYSIWYG con valor Markdown y toolbar MD3',
    sections: [{ title: 'ZnRichTextEditor', content: 'Formato inline, encabezados, párrafos, alineación, tablas y edición de Markdown crudo.' }]
  },
  {
    key: 'data-charts', title: 'Gráficos SVG (ui-data-charts)', subtitle: 'Barras, líneas, áreas, pie y donut con datos y configuración declarativos',
    sections: [{ title: 'ZnChart', content: 'Una colección de datos más un config de mapeo, series, ejes y colores; el detalle se abre al hacer clic en una marca y se cierra al repetir el clic o pulsar Esc.' }]
  },
  {
    key: 'data-charts-data', title: 'Datos y config de los gráficos', subtitle: 'Los objetos data y config que recibe cada ejemplo de ui-data-charts',
    sections: [{ title: 'Objetos de ejemplo', content: 'Cada tarjeta muestra el arreglo data y el objeto config exactos que usa la galería; puedes copiarlos como punto de partida.' }]
  },
  {
    key: 'dashlets', title: 'Dashlets (ui-data-dashlet)', subtitle: 'Cards de dashboard para métricas KPI, resúmenes, sparklines y progreso',
    sections: [{ title: 'ZnDashlet', content: 'Cards con variantes de color MD3, modo relleno u outline y altura configurable; los componentes Counter, Summary, Sparkline y Progress los componen.' }]
  },
  {
    key: 'dashlets-data', title: 'Datos y config de los dashlets', subtitle: 'Los objetos data y config que recibe cada ejemplo de ui-data-dashlet',
    sections: [{ title: 'Objetos de ejemplo', content: 'Cada tarjeta muestra el arreglo data y el objeto config exactos que usa la galería; puedes copiarlos como punto de partida.' }]
  },
  {
    key: 'swiper', title: 'Swiper de contenido (ZnSwiper)', subtitle: 'Mostrador de contenido con indicadores, flechas y avance automático',
    sections: [{ title: 'ZnSwiper', content: 'Los hijos directos del slot son las slides: probá una card por slide con autoplay, un carrusel de dashlets con perView e indicadores de línea, y el control manual con los métodos expuestos.' }]
  },
  {
    key: 'dialogs', title: 'Diálogos (ZnDialog)', subtitle: 'Diálogos modales nativos con estilo Material Design 3',
    sections: [{ title: 'Diálogos', content: 'Abre diálogos base y prueba alertas, confirmaciones y preguntas.' }]
  },
  {
    key: 'icons', title: 'Iconos (ZnIcon)', subtitle: 'Catálogo y carga de iconos Material Design',
    sections: [{ title: 'Iconos', content: 'Explora familias, tamaños, accesibilidad y carga diferida.' }]
  },
  {
    key: 'avatar', title: 'Avatares (ZnAvatar)', subtitle: 'Imágenes de usuario circulares, redondeadas y cuadradas, con selección de archivo y downscale',
    sections: [{ title: 'ZnAvatar', content: 'Formas Material You, tamaños, src por URL o base64 y helpers de recorte para avatares de PWA.' }]
  },
  {
    key: 'lists', title: 'Listas (ZnList / ZnListItem)', subtitle: 'Filas Material You con avatar, icono, texto de apoyo, estado y acciones',      sections: [{ title: 'ZnList', content: 'Una línea, dos líneas, selección, acciones al extremo derecho y opciones enriquecidas de ZnSelect.' }]
  },
  {
    key: 'files', title: 'Archivos (ui-file)', subtitle: 'Selector y vista de archivos en lista o grilla, con drag & drop, thumbnail y acciones',
    sections: [{ title: 'ZnFileInput / ZnFileList', content: 'Listas y grillas de archivos, full width, drag & drop, thumbnail para imágenes, acceso a archivos y búsqueda de archivos.' }]
  },
  {
    key: 'media-viewer', title: 'Visor de imágenes (ZnImageViewer)', subtitle: 'Galería con índice inicial, zoom, desplazamiento y pantalla completa',
    sections: [{ title: 'ZnImageViewer', content: 'Un array de imágenes y un índice de inicio: cambia de página con flechas, indicadores o arrastre, amplía hasta 500 %, desplaza el viewport y entra en pantalla completa.' }]
  },
  {
    key: 'media-cropper', title: 'Recorte de imágenes (ZnImageCropper)', subtitle: 'Encuadra, escala y recorta con forma rectangular, redondeada o circular',
    sections: [{ title: 'ZnImageCropper', content: 'La imagen cubre el marco: arrástrala y haz zoom para encuadrar, elige la forma del recorte y obtén una imagen nueva en data URL lista para guardar o descargar.' }]
  },
  {
    key: 'layout', title: 'Layout (ZnBox / ZnRow)', subtitle: 'Contenedores y herramientas de distribución',
    sections: [{ title: 'Layout', content: 'Compón interfaces con cajas, filas, espacios y grillas.' }]
  },
  {
    key: 'sections', title: 'Secciones (ZnSection)', subtitle: 'Agrupación de contenido, modo colapsable y grillas internas',
    sections: [{ title: 'Secciones', content: 'Prueba encabezados, expansión y distribución en columnas.' }]
  },
  {
    key: 'screen', title: 'Pantallas (ZnScreen)', subtitle: 'Top App Bar sticky con icono, título y acciones',
    sections: [{ title: 'Pantallas', content: 'Una pantalla combina encabezado, acciones y contenido desplazable.' }]
  },
  {
    key: 'tabs', title: 'Pestañas (ZnTabs)', subtitle: 'Organiza contenido relacionado en grupos pares',
    sections: [{ title: 'Pestañas', content: 'Cambia entre paneles relacionados con navegación por teclado y estados accesibles.' }]
  },
  {
    key: 'navigation-layout', title: 'Navegación (ZnMasterSlaveLayout)', subtitle: 'Pantalla maestra y vista de contenido para apps con router',
    sections: [{ title: 'Navegación', content: 'Revisa el layout de navegación y su adaptación a pantallas pequeñas.' }]
  },
  {
    key: 'legacy', title: 'Utilidades', subtitle: 'Estado de conexión y formato de fechas',
    sections: [{ title: 'Utilidades', content: 'Consulta las funciones auxiliares compartidas por las aplicaciones.' }]
  },
  {
    key: 'about', title: 'Acerca de la app (ZnAbout)', subtitle: 'Presenta los metadatos de una aplicación',
    sections: [{ title: 'Información de la aplicación', content: 'ZnAbout presenta nombre, versión, descripción y autor desde el package.json de cada app.' }]
  },
  {
    key: 'settings', title: 'Configuración (settings-core)', subtitle: 'Persistencia JSON en Web Storage con proxy profundo y valores por defecto',
    sections: [{ title: 'Configuración y estado', content: 'createSettings provee un proxy reactivo profundo persistido en Web Storage para gestionar las opciones de cada app.' }]
  },
  {
    key: 'pwa-color-scheme', title: 'Esquema de color (useColorScheme)', subtitle: 'Sigue el tema del sistema o fija una preferencia clara/oscuro',
    sections: [{ title: 'Esquema de color', content: 'Detección de prefers-color-scheme en tiempo real con preferencia system, light o dark.' }, { title: 'Cambiar preferencia', content: 'Alterna entre seguimiento automático del sistema y temas fijados manualmente.' }]
  },
  {
    key: 'pwa-bar-styling', title: 'Barras del sistema (usePwaMeta)', subtitle: 'theme-color, fondo de carga y sincronización con ZnScreen',
    sections: [{ title: 'Barras del sistema', content: 'Ajusta la barra superior con preset de colores y sincroniza su tono con el header de ZnScreen.' }]
  },
  {
    key: 'pwa-install', title: 'Instalación PWA (usePwaInstall)', subtitle: 'Detección de instalación, diálogo nativo y popup ZnPwaInstallPrompt',
    sections: [{ title: 'Instalación', content: 'Estado instalada/navegador, activación del diálogo nativo y ciclo de eventos del popup.' }]
  },
  {
    key: 'calendar-month', title: 'Calendario · mes (ZnCalendar)', subtitle: 'Vista mensual con selección de un día y marcas de eventos',
    sections: [{ title: 'Mes y selección', content: 'Selecciona un día sobre la cuadrícula, escribe la fecha en el campo opcional y observa la marca de hoy.' }, { title: 'Eventos', content: 'Eventos de un día y de varios días, con color, detalle completo o puntos compactos.' }]
  },
  {
    key: 'calendar-range', title: 'Calendario · rango', subtitle: 'Selección de un rango de fechas con inicio y fin',
    sections: [{ title: 'Rango de fechas', content: 'Dos clics definen el rango, que se marca por completo y puede editarse también desde los campos.' }, { title: 'Rangos predefinidos', content: 'El rango es un v-model: fíjalo desde botones externos y el calendario navega a esa fecha.' }]
  },
  {
    key: 'calendar-week', title: 'Calendario · semana', subtitle: 'Siete columnas con navegación semanal, mensual y anual',
    sections: [{ title: 'Vista de semana', content: 'Flechas para cambiar de semana, selectores de mes y año y encabezados de día como control de selección.' }]
  },
  {
    key: 'calendar-day', title: 'Calendario · día', subtitle: 'Agenda de un día con eventos ordenados por hora',
    sections: [{ title: 'Vista de día', content: 'Campo de fecha integrado, flechas día a día y encabezado seleccionable; sin eventos muestra el estado vacío.' }]
  }
]
