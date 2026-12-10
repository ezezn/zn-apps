<template>
  <DemoView view="data-grid">
    <ZnSection title="1. Grilla completa (piezas integradas)" collapsible :columns="1">
      <p class="section-desc">
        <code>ZnDataGrid</code> recibe <code>data</code> y <code>columns</code>.
        Cuando no se le pasa un estado compartido compone su propia barra de
        filtros y su paginación. Las columnas usan los tipos de
        <code>ui-data-core</code>: <code>text</code>, <code>select</code>,
        <code>date</code>, <code>number</code> o <code>custom-render</code>.
        Activa una celda editable para abrir el diálogo de edición.
      </p>

      <ZnDataGrid
        :data="standaloneRows"
        :columns="columns"
        :filters="filters"
        :page-size="5"
        editable
        label="Tareas de ejemplo"
        edit-label="Editar"
        save-label="Guardar"
        cancel-label="Cancelar"
        empty-text="No hay tareas"
        @update:data="updateStandalone"
      />
    </ZnSection>

    <ZnSection title="2. Grilla, filtros y paginación separados" collapsible :columns="1">
      <p class="section-desc">
        <code>useDataGrid</code> crea un estado reactivo compartido. Cada pieza
        (<code>ZnDataGridFilters</code>, <code>ZnDataGrid</code> y
        <code>ZnDataGridPagination</code>) puede vivir en un contenedor distinto
        y todas reaccionan a los mismos filtros, orden y página. La barra de
        filtros muestra el limpiar y el selector tabla/cards en línea con los
        fields mediante <code>show-clear</code> y
        <code>show-view-switch</code>; <code>v-model:view</code> comparte la
        vista con la grilla.
      </p>

      <ZnBox variant="outlined" class="grid-piece">
        <ZnDataGridFilters
          :grid="grid"
          show-view-switch
          v-model:view="sharedView"
        />
      </ZnBox>

      <ZnCard variant="outlined" class="grid-card">
        <ZnDataGrid
          :grid="grid"
          :show-view-switch="false"
          v-model:view="sharedView"
          editable
          label="Tareas con estado compartido"
          edit-label="Editar"
          save-label="Guardar"
          cancel-label="Cancelar"
          @update:data="updateShared"
        />
      </ZnCard>

      <ZnBox variant="outlined" class="grid-piece">
        <ZnDataGridPagination :grid="grid" />
      </ZnBox>

      <ZnBox variant="outlined" class="grid-output">
        <span class="showcase-label">Filas actuales</span>
        <pre class="json-dump">{{ sharedJson }}</pre>
      </ZnBox>
    </ZnSection>

    <ZnSection title="3. Estado vacío" collapsible :columns="1">
      <p class="section-desc">
        Sin filas, la grilla muestra el icono y el texto configurados. Si los
        filtros ocultan todos los resultados, el mensaje es distinto del estado
        vacío de origen.
      </p>

      <ZnDataGrid
        :data="[]"
        :columns="columns.slice(0, 3)"
        :show-filters="false"
        :show-pagination="false"
        empty-text="Todavía no hay tareas registradas"
      />
    </ZnSection>

    <ZnSection title="4. Barra de filtros compacta" collapsible :columns="1">
      <p class="section-desc">
        Los fields de la barra usan <code>size="xsmall"</code> por defecto y
        ocupan el ancho restante. Con <code>show-view-switch</code> se agregan
        los botones de tabla/cards y con <code>:show-clear="false"</code> se
        oculta el limpiar; ambos son acciones de texto, sólo icono, alineadas
        con los fields.
      </p>

      <ZnBox variant="outlined" class="grid-piece">
        <ZnDataGridFilters
          :grid="compactGrid"
          show-view-switch
          :show-clear="false"
          v-model:view="compactView"
        />
      </ZnBox>

      <ZnCard variant="outlined" class="grid-card">
        <ZnDataGrid
          :grid="compactGrid"
          :show-view-switch="false"
          :view="compactView"
        />
      </ZnCard>
    </ZnSection>

    <ZnSection title="5. Celdas según el tipo de campo" collapsible :columns="1">
      <p class="section-desc">
        Cada celda de una columna sin <code>render</code> se dibuja con
        <code>ZnDataViewField</code>, igual que en <code>/data/view</code>: el
        <code>type</code> de la columna decide el formato. Así, un
        <code>multi-select</code> o una <code>list</code> se ven como chips, un
        <code>color</code> como muestra + hexadecimal, un
        <code>richtext</code> como Markdown formateado, un <code>select</code>
        con la etiqueta de la opción, una columna <code>switch</code> como texto
        traducido y una columna <code>file</code> con la lista de archivos. En la
        tabla el encabezado ya identifica la columna, por eso la celda oculta la
        etiqueta y la descripción del campo.
      </p>

      <ZnDataGrid
        :data="fieldRows"
        :columns="fieldColumns"
        :show-filters="false"
        :show-pagination="false"
        label="Equipo de ejemplo"
        empty-text="No hay personas"
        true-text="Activa"
        false-text="Inactiva"
      />

      <ZnBox variant="outlined" class="grid-output">
        <span class="showcase-label">Cómo se presentan los tipos</span>
        <ul class="type-list">
          <li>
            <code>text</code>, <code>email</code>, <code>phone</code>,
            <code>number</code>, <code>date</code>, <code>time</code>,
            <code>datetime</code> y <code>select</code> usan
            <code>formatFieldValue</code> (<code>—</code> si están vacíos).
          </li>
          <li>
            <code>multi-select</code> y <code>list</code> se muestran como chips
            MD3, con la etiqueta de cada opción.
          </li>
          <li>
            <code>color</code> muestra una muestra de color y su hexadecimal;
            <code>richtext</code> monta <code>ZnRichTextView</code>.
          </li>
          <li>
            <code>file</code> monta <code>ZnFileList</code>: con
            <code>preview</code> se ve la miniatura de las imágenes, con
            <code>layout: 'grid'</code> la celda usa grilla y con
            <code>downloadable</code> se descarga una copia. La columna
            <em>Archivo</em> usa el layout de lista.
          </li>
          <li>
            <code>switch</code> y <code>checkbox</code> usan las etiquetas
            <code>true-text</code> y <code>false-text</code> de la grilla
            (<code>Yes</code>/<code>No</code> por defecto); aquí son
            <em>Activa</em>/<em>Inactiva</em>, como muestra la columna
            <em>Estado</em>.
          </li>
          <li>
            Cualquier tipo se puede reemplazar con <code>render(row, context)</code>;
            la columna deja de ser editable y el valor se relee en cada render.
          </li>
        </ul>
      </ZnBox>
    </ZnSection>

    <ZnSection title="6. Campo de archivo en la grilla" collapsible :columns="1">
      <p class="section-desc">
        Una columna <code>type: 'file'</code> se presenta con
        <code>ZnFileList</code>. Con la clave <code>layout</code> la celda usa
        lista o grilla, <code>preview</code> muestra la miniatura de las imágenes
        y <code>downloadable</code> agrega la descarga de una copia. Al pulsar el
        archivo se abre en otra pestaña, así que esta demo no es editable: en una
        grilla <code>editable</code> la celda abriría el diálogo con
        <code>ZnDataFileInput</code>.
      </p>

      <ZnDataGrid
        :data="fileRows"
        :columns="fileColumns"
        :show-filters="false"
        :show-pagination="false"
        label="Documentos de ejemplo"
        empty-text="No hay documentos"
      />
    </ZnSection>

    <ZnSection title="7. Vista de tarjetas con etiquetas" collapsible :columns="1">
      <p class="section-desc">
        Con <code>view="card"</code> (o al estrecharse por debajo de
        <code>card-breakpoint</code>) cada columna pasa a ser un campo con su
        etiqueta encima y el mismo renderizado por tipo. La primera columna actúa
        como título de la tarjeta.
      </p>

      <ZnDataGrid
        :data="fieldRows.slice(0, 2)"
        :columns="fieldColumns.slice(0, 6)"
        view="card"
        :show-filters="false"
        :show-pagination="false"
        label="Equipo en tarjetas"
      />
    </ZnSection>

    <ZnSection title="8. Columnas y filtros (JSON)" collapsible :expanded="false" :columns="1">
      <p class="section-desc">
        <code>filter.match(query, row)</code> permite un filtro propio; las
        columnas <code>custom-render</code> exponen
        <code>render(row, { column, rowIndex, value })</code>.
      </p>

      <ZnBox variant="outlined" class="grid-output">
        <span class="showcase-label">columns</span>
        <pre class="json-dump">{{ columnsJson }}</pre>
      </ZnBox>

      <ZnBox variant="outlined" class="grid-output">
        <span class="showcase-label">filters</span>
        <pre class="json-dump">{{ filtersJson }}</pre>
      </ZnBox>
    </ZnSection>
  </DemoView>
</template>

<script setup>
import { computed, h, ref } from 'vue'
import { ZnBox, ZnCard, ZnChip, ZnSection } from '@zn-apps/ui-core'
import { clone } from '@zn-apps/ui-data-core'
import {
  ZnDataGrid,
  ZnDataGridFilters,
  ZnDataGridPagination,
  useDataGrid
} from '@zn-apps/ui-data-grid'
import DemoView from '../../components/DemoView.vue'

const statusOptions = [
  { value: 'open', label: 'Abierta' },
  { value: 'progress', label: 'En curso' },
  { value: 'done', label: 'Completada' }
]

const demoRows = [
  { code: 'TSK-01', name: 'Revisar propuesta de diseño', status: 'open', priority: 2, due: '2026-11-18', notes: 'Falta validar con el equipo.' },
  { code: 'TSK-02', name: 'Implementar formulario de alta', status: 'progress', priority: 5, due: '2026-11-20', notes: '' },
  { code: 'TSK-03', name: 'Actualizar iconos de la app', status: 'done', priority: 1, due: '2026-11-14', notes: 'Generado con build:icons.' },
  { code: 'TSK-04', name: 'Documentar componentes nuevos', status: 'open', priority: 3, due: '2026-11-25', notes: '' },
  { code: 'TSK-05', name: 'Revisar accesibilidad del diálogo', status: 'progress', priority: 8, due: '2026-11-21', notes: 'Foco y Escape.' },
  { code: 'TSK-06', name: 'Preparar demo de la grilla', status: 'open', priority: 4, due: '2026-11-19', notes: '' },
  { code: 'TSK-07', name: 'Migrar textos al esquema i18n', status: 'done', priority: 2, due: '2026-11-10', notes: '' },
  { code: 'TSK-08', name: 'Optimizar sprites de iconos', status: 'open', priority: 6, due: '2026-12-02', notes: 'Sólo los glifos usados.' },
  { code: 'TSK-09', name: 'Validar borradores sin conexión', status: 'progress', priority: 7, due: '2026-11-28', notes: '' }
]

const columns = [
  { key: 'code', label: 'Código', type: 'custom-render', render: (row) =>
    h(ZnChip, { variant: 'suggestion', size: 'small', label: row.code }) },
  { key: 'name', label: 'Tarea', type: 'text', sortable: true },
  { key: 'status', label: 'Estado', type: 'select', sortable: true, options: statusOptions },
  { key: 'priority', label: 'Prioridad', type: 'number', sortable: true },
  { key: 'due', label: 'Vence', type: 'date', sortable: true },
  { key: 'notes', label: 'Notas', type: 'textarea' }
]

const filters = [
  { key: 'name', label: 'Tarea', type: 'text', placeholder: 'Buscar por nombre' },
  { key: 'status', label: 'Estado', type: 'select', options: statusOptions },
  {
    key: 'due',
    label: 'Vencimiento',
    type: 'date-range',
    startLabel: 'Desde',
    endLabel: 'Hasta'
  }
]

const standaloneRows = ref(clone(demoRows))
const sharedRows = ref(clone(demoRows))
const compactRows = ref(clone(demoRows))
const sharedView = ref('table')
const compactView = ref('table')
const grid = useDataGrid({
  data: sharedRows,
  columns,
  filters,
  pageSize: 4
})
const compactGrid = useDataGrid({
  data: compactRows,
  columns,
  filters,
  pageSize: 4
})

function updateStandalone(rows) {
  standaloneRows.value = rows
}

function updateShared(rows) {
  sharedRows.value = rows
}

const sharedJson = computed(() => JSON.stringify(sharedRows.value, null, 2))
const columnsJson = computed(() => JSON.stringify(columns, null, 2))
const filtersJson = computed(() => JSON.stringify(filters, null, 2))

/* --------------------------------------------------------------------------
   Celdas según el tipo de campo
   -------------------------------------------------------------------------- */
/** Miniatura de ejemplo (SVG) para las celdas de archivo, sin red. */
const DEMO_IMAGE =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#6750a4"/><circle cx="48" cy="48" r="24" fill="#e8def8"/></svg>'
  )

/** PDF mínimo de ejemplo para demostrar la descarga de una copia. */
const DEMO_PDF =
  'data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iajw8L1R5cGUvQ2F0YWxvZy9QYWdlcyAyIDAgUj4+ZW5kb2JqCjIgMCBvYmo8PC9UeXBlL1BhZ2VzL0tpZHNbMyAwIFJdL0NvdW50IDE+PmVuZG9iagozIDAgb2JqPDwvVHlwZS9QYWdlL1BhcmVudCAyIDAgUi9NZWRpYUJveFswIDAgMjAwIDEwMF0+PmVuZG9iagp0cmFpbGVyPDwvUm9vdCAxIDAgUj4+CiUlRU9GCg=='

const pdfFile = {
  url: DEMO_PDF,
  mimeType: 'application/pdf',
  name: 'informe.pdf',
  size: 34816
}

const imageFile = {
  url: DEMO_IMAGE,
  mimeType: 'image/svg+xml',
  name: 'portada.svg',
  size: 512
}

const roleOptions = [
  { value: 'admin', label: 'Administración' },
  { value: 'editor', label: 'Edición' },
  { value: 'viewer', label: 'Sólo lectura' }
]

const tagOptions = [
  { value: 'design', label: 'Diseño' },
  { value: 'code', label: 'Código' },
  { value: 'research', label: 'Investigación' }
]

const fieldRows = [
  {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    role: 'admin',
    score: 98,
    joined: '2026-01-15',
    tags: ['design', 'code'],
    keywords: ['MD3', 'chips', 'tokens'],
    brand: '#6750a4',
    bio: '**Primera** programadora, con *notas* en Markdown.',
    active: true,
    resume: pdfFile
  },
  {
    name: 'Grace Hopper',
    email: 'grace@example.com',
    role: 'editor',
    score: 94,
    joined: '2026-02-03',
    tags: ['code', 'research'],
    keywords: ['compiladores'],
    brand: '#006a6a',
    bio: 'Inventó el **compilador** y ~~nada más~~ mucho más.',
    active: true,
    resume: imageFile
  },
  {
    name: 'Alan Turing',
    email: '',
    role: 'viewer',
    score: 91,
    joined: '2026-03-21',
    tags: [],
    keywords: [],
    brand: '#8f4c38',
    bio: '',
    active: false,
    resume: null
  }
]

const fieldColumns = [
  { key: 'name', label: 'Nombre', type: 'text', sortable: true },
  { key: 'active', label: 'Estado', type: 'switch' },
  { key: 'resume', label: 'Archivo', type: 'file', preview: true },
  { key: 'role', label: 'Rol', type: 'select', sortable: true, options: roleOptions },
  { key: 'email', label: 'Correo', type: 'email' },
  { key: 'score', label: 'Puntaje', type: 'number', sortable: true },
  { key: 'joined', label: 'Alta', type: 'date', sortable: true },
  { key: 'tags', label: 'Etiquetas', type: 'multi-select', options: tagOptions },
  { key: 'keywords', label: 'Palabras', type: 'list' },
  { key: 'brand', label: 'Color', type: 'color' },
  { key: 'bio', label: 'Bio', type: 'richtext' }
]

/* --------------------------------------------------------------------------
   Celdas de archivo
   -------------------------------------------------------------------------- */
const fileRows = [
  {
    code: 'DOC-01',
    title: 'Informe trimestral',
    owner: 'Ada Lovelace',
    main: pdfFile,
    extras: [pdfFile, imageFile]
  },
  {
    code: 'DOC-02',
    title: 'Portada de la propuesta',
    owner: 'Grace Hopper',
    main: imageFile,
    extras: [imageFile]
  }
]

const fileColumns = [
  { key: 'title', label: 'Documento', type: 'text', sortable: true },
  { key: 'code', label: 'Código', type: 'text' },
  { key: 'owner', label: 'Responsable', type: 'text' },
  { key: 'main', label: 'Archivo', type: 'file', preview: true },
  {
    key: 'extras',
    label: 'Adjuntos',
    type: 'file',
    layout: 'grid',
    downloadable: true
  }
]
</script>

<style scoped>
.section-desc {
  margin: 0 0 16px;
  color: var(--md-on-surface-variant);
  line-height: 1.5;
}

.grid-piece {
  margin-bottom: 12px;
}

.grid-card {
  margin-bottom: 12px;
}

.grid-output {
  margin-top: 16px;
}

.showcase-label {
  display: block;
  margin-bottom: 8px;
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.4px;
  text-transform: uppercase;
}

.type-list {
  margin: 0;
  padding-left: 20px;
  color: var(--md-on-background);
  line-height: 1.6;
}

.type-list li + li {
  margin-top: 6px;
}

.json-dump {
  overflow-x: auto;
  max-height: 320px;
  margin: 0;
  padding: 12px;
  border-radius: 8px;
  background: var(--md-surface-container-low);
  color: var(--md-on-background);
  font-family: monospace;
  font-size: 0.8125rem;
  line-height: 1.5;
}
</style>
