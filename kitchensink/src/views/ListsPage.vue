<template>
  <DemoView view="lists">
    <ZnSection title="1. Una línea" collapsible>
      <p class="section-desc">
        Cada fila es un <code>ZnListItem</code> dentro de un <code>ZnList</code> (56 px). La zona
        inicial admite un icono o un texto corto y el extremo derecho un
        <code>trailingText</code>.
      </p>

      <ZnList condensed>
        <ZnListItem label="Inicio" icon="home" trailing-text="Activo" />
        <ZnListItem label="Cuentas" icon="account_balance_wallet" trailing-text="3" />
        <ZnListItem label="Hoy" leading-text="09:30" trailing-text="-$4,00" />
      </ZnList>
    </ZnSection>

    <ZnSection title="2. Dos líneas y avatar" collapsible>
      <p class="section-desc">
        Con <code>supportingText</code> la fila mide 72 px. <code>avatar</code> acepta una URL o una
        data URL base64 y se recorta en círculo de 40 px; el slot <code>#leading</code> permite
        cualquier contenido propio.
      </p>

      <ZnList condensed divided>
        <ZnListItem
          v-for="person in people"
          :key="person.name"
          :label="person.name"
          :supporting-text="person.role"
          :avatar="person.avatar"
        />
      </ZnList>
    </ZnSection>

    <ZnSection title="3. Estados" collapsible>
      <p class="section-desc">
        <code>selected</code> usa <code>secondary-container</code>, <code>disabled</code> reduce la
        opacidad y <code>clickable</code> agrega foco, hover y activación con Enter/Espacio. El
        último click se refleja abajo.
      </p>

      <ZnList condensed divided>
        <ZnListItem label="Elemento seleccionado" icon="star" selected trailing-text="Seleccionado" />
        <ZnListItem label="Elemento deshabilitado" icon="block" disabled />
        <ZnListItem
          label="Elemento clicable"
          icon="touch_app"
          clickable
          trailing-text="Enter / Espacio"
          @click="onClick('Elemento clicable')"
        />
        <ZnListItem
          label="Con caja de selección"
          checkbox
          :checked="checked"
          clickable
          @click="checked = !checked"
        />
      </ZnList>

      <ZnRow padding="0" gap="8px">
        <span class="state-chip">{{ lastClick || 'sin clicks' }}</span>
        <span class="state-chip">{{ checked ? 'marcado' : 'sin marcar' }}</span>
      </ZnRow>
    </ZnSection>

    <ZnSection title="4. Acción al extremo derecho" collapsible>
      <p class="section-desc">
        El slot <code>#action</code> admite botones, chips o cualquier control. Sus clicks no
        disparan el click de la fila, así que ambos pueden convivir.
      </p>

      <ZnList condensed divided>
        <ZnListItem
          v-for="person in people.slice(0, 3)"
          :key="person.name"
          :label="person.name"
          :supporting-text="person.role"
        >
          <template #leading>
            <ZnAvatar :src="person.avatar" :alt="person.name" :size="40" />
          </template>
          <template #action>
            <ZnButton variant="text" icon-only :aria-label="`Editar ${person.name}`" @click="onClick(`Editar ${person.name}`)">
              <ZnIcon name="edit" :size="20" />
            </ZnButton>
            <ZnButton variant="text" icon-only :aria-label="`Eliminar ${person.name}`" @click="onClick(`Eliminar ${person.name}`)">
              <ZnIcon name="delete" :size="20" />
            </ZnButton>
          </template>
        </ZnListItem>
      </ZnList>
    </ZnSection>

    <ZnSection title="5. Densidad (condensed), lista dividida y tres líneas" collapsible>
      <p class="section-desc">
        <code>divided</code> dibuja separadores entre filas y <code>lines</code> fuerza la altura
        MD3: 56, 72 u 88 px (tres líneas). <code>condensed</code> reduce alto y relleno de cada fila
        (se hereda del <code>ZnList</code> a sus items) para listas densas de datos.
      </p>

      <p class="showcase-label">Normal (56 / 72 / 88 px)</p>
      <ZnList divided>
        <ZnListItem
          label="Transferencia programada"
          supporting-text="Vence el 12/12 · Cuenta de ahorro"
          leading-text="12/12"
          trailing-text="$120,00"
          :lines="3"
        />
        <ZnListItem
          label="Pago de tarjeta"
          supporting-text="Pagado el 01/12"
          leading-text="01/12"
          trailing-text="$45,00"
          :lines="3"
        />
      </ZnList>

      <p class="showcase-label showcase-label--spaced">condensed (40 / 56 / 72 px)</p>
      <ZnList condensed divided>
        <ZnListItem
          label="Transferencia programada"
          supporting-text="Vence el 12/12 · Cuenta de ahorro"
          leading-text="12/12"
          trailing-text="$120,00"
          :lines="3"
        />
        <ZnListItem
          label="Pago de tarjeta"
          supporting-text="Pagado el 01/12"
          leading-text="01/12"
          trailing-text="$45,00"
          :lines="3"
        />
      </ZnList>
    </ZnSection>

    <ZnSection title="6. Opciones de ZnSelect" collapsible>
      <p class="section-desc">
        <code>ZnSelect</code> reutiliza este patrón: las opciones aceptan <code>avatar</code>,
        <code>icon</code>, <code>leadingText</code>, <code>supportingText</code> y
        <code>trailingText</code>, y el menú las dibuja con <code>ZnListItem</code>.
      </p>

      <div class="lists-select">
        <ZnSelect
          v-model="userId"
          label="Usuario"
          :options="userOptions"
          placeholder="Elige un usuario"
        />
        <ZnSelect
          v-model="accountIds"
          label="Cuentas"
          multiple
          :options="accountOptions"
          placeholder="Elige cuentas"
        />
      </div>
    </ZnSection>
  </DemoView>
</template>

<script setup>
import { ref } from 'vue'
import { ZnAvatar, ZnButton, ZnIcon, ZnList, ZnListItem, ZnRow, ZnSection, ZnSelect } from '@zn-apps/ui-core'
import DemoView from '../components/DemoView.vue'

const lastClick = ref('')
const checked = ref(false)

function onClick(value) {
  lastClick.value = value
}

function avatar(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const people = [
  {
    name: 'Ada Lovelace',
    role: 'Arquitectura',
    avatar: avatar(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#FFE9CC"/><circle cx="48" cy="54" r="26" fill="#F4A261"/><circle cx="39" cy="50" r="3.5" fill="#3E2723"/><circle cx="57" cy="50" r="3.5" fill="#3E2723"/><path d="M42 64q6 6 12 0" stroke="#3E2723" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'
    )
  },
  {
    name: 'Grace Hopper',
    role: 'Compiladores',
    avatar: avatar(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#DFF3EC"/><circle cx="48" cy="58" r="24" fill="#66BB6A"/><circle cx="38" cy="48" r="4" fill="#2F2F2F"/><circle cx="58" cy="48" r="4" fill="#2F2F2F"/><path d="M36 60q12 12 24 0" stroke="#2F2F2F" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'
    )
  },
  {
    name: 'Alan Turing',
    role: 'Investigación',
    avatar: avatar(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#E3F2FD"/><rect x="22" y="30" width="52" height="44" rx="12" fill="#64B5F6"/><circle cx="39" cy="48" r="7" fill="#FFFFFF"/><circle cx="57" cy="48" r="7" fill="#FFFFFF"/><circle cx="39" cy="48" r="3" fill="#14395C"/><circle cx="57" cy="48" r="3" fill="#14395C"/><rect x="38" y="61" width="20" height="5" rx="2.5" fill="#14395C"/></svg>'
    )
  }
]

const userId = ref(1)

const userOptions = people.map((person, index) => ({
  value: index + 1,
  label: person.name,
  supportingText: person.role,
  avatar: person.avatar
}))

const accountIds = ref([1])

const accountOptions = [
  { value: 1, label: 'Cuenta corriente', icon: 'account_balance_wallet', trailingText: 'USD' },
  { value: 2, label: 'Ahorro', icon: 'savings', trailingText: 'USD' },
  { value: 3, label: 'Billetera', icon: 'wallet', trailingText: 'ARS' }
]
</script>

<style scoped>
.showcase-label {
  margin: 0 0 8px;
}

.showcase-label--spaced {
  display: block;
  margin-top: 16px;
}

.lists-select {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  max-width: 640px;
}
</style>
