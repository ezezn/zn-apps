<template>
  <div class="transaction-grid">
    <ZnDataGridFilters
      :grid="grid"
      show-view-switch
      v-model:view="view"
      :clear-label="t('common.clearFilters')"
      :view-switch-label="t('common.view')"
      :table-view-label="t('common.tableView')"
      :card-view-label="t('common.cardView')"
    />

    <ZnDataGrid
      :grid="grid"
      :view="view"
      :show-view-switch="false"
      :empty-text="emptyText"
      :no-results-text="t('transactions.noResults')"
      :label="t('transactions.title')"
      :edit-label="t('common.edit')"
      :save-label="t('common.save')"
      :cancel-label="t('common.cancel')"
    />
  </div>
</template>

<script setup>
import { computed, h, ref, watch } from 'vue'
import { ZnButton, ZnIcon } from '@zn-apps/ui-core'
import { ZnDataGrid, ZnDataGridFilters, useDataGrid } from '@zn-apps/ui-data-grid'
import { i18n } from '../i18n/index.js'
import { accountOptions } from '../helpers/accounts.js'
import UserAvatar from './UserAvatar.vue'
import { userAvatarIcon, userAvatarSrc } from '../data/avatars.js'
import { TRANSACTION_TYPES, transactionAccountIds } from '../helpers/transactions.js'
import { transactionBalances } from '../helpers/balances.js'
import { useMoney } from '../composables/useMoney.js'

const props = defineProps({
  transactions: { type: Array, default: () => [] },
  accounts: { type: Array, default: () => [] },
  /** Fixed account context: hides the account filter and column. */
  lockedAccountId: { type: Number, default: null },
  /** Fixed type context: hides the type filter and column. */
  lockedType: { type: String, default: null },
  /** Visible account filter, preselected (e.g. from `?account=`). */
  initialAccountId: { type: Number, default: null },
  /** Users available for the registeredBy filter. */
  users: { type: Array, default: () => [] }
})

const emit = defineEmits(['edit', 'delete'])

const t = (...args) => i18n.global.t(...args)
const { money, signedMoney, currencyFor } = useMoney()

const view = ref('table')

/** Account selected in the grid filter; empty means "all accounts". */
const accountFilterId = ref(null)

/** True when the grid shows the movements of a single account. */
const singleAccountId = computed(() => {
  if (props.lockedAccountId) return Number(props.lockedAccountId)
  return accountFilterId.value
})

function accountFor(accountId) {
  return props.accounts.find((account) => account.id === Number(accountId)) || null
}

function accountName(accountId) {
  return accountFor(accountId)?.name || '—'
}

/** A transaction is stated in the currency of the account it moves from. */
function transactionCurrency(transaction) {
  const [accountId] = transactionAccountIds(transaction)
  return currencyFor(accountFor(accountId))
}

function userFor(userId) {
  return props.users.find((user) => user.id === Number(userId)) || null
}

function userName(userId) {
  return userFor(userId)?.name || '—'
}

/** "Registrado por" cell: the user's avatar next to their name. */
function renderUser(row) {
  const user = userFor(row.registeredById)
  if (!user) return h('span', { class: 'fin-user__name' }, row.registeredBy)
  return h('span', { class: 'fin-user' }, [
    h(UserAvatar, { user, size: 24 }),
    h('span', { class: 'fin-user__name' }, user.name)
  ])
}

function amountForRow(transaction) {
  if (transaction.type === TRANSACTION_TYPES.CREDIT) return transaction.amount
  if (transaction.type === TRANSACTION_TYPES.DEBIT) return -transaction.amount
  return transaction.amount
}

/** Running balance of the single account after each movement. */
const balancesByTransaction = computed(() =>
  singleAccountId.value ? transactionBalances(props.transactions, singleAccountId.value) : null
)

const singleAccountCurrency = computed(() => currencyFor(accountFor(singleAccountId.value)))

function amountClass(transaction) {
  if (transaction.type === TRANSACTION_TYPES.CREDIT) return 'fin-amount--credit'
  if (transaction.type === TRANSACTION_TYPES.DEBIT) return 'fin-amount--debit'
  return 'fin-amount--neutral'
}

const rows = computed(() =>
  props.transactions.map((transaction) => {
    const accountIds = transactionAccountIds(transaction)
    return {
      ...transaction,
      accountIds,
      account: accountIds.map(accountName).join(' → '),
      registeredBy: userName(transaction.registeredBy),
      registeredById: transaction.registeredBy,
      typeLabel: t(`types.${transaction.type}`),
      currency: transactionCurrency(transaction),
      amountValue: amountForRow(transaction),
      balanceAfter: balancesByTransaction.value?.get(transaction.id) ?? null
    }
  })
)

function renderAmount(row) {
  const transaction = { type: row.type, amount: row.amount }
  const text = row.type === TRANSACTION_TYPES.TRANSFER
    ? money(transaction.amount, row.currency)
    : signedMoney(amountForRow(transaction), row.currency)
  return h('span', { class: ['fin-amount', amountClass(transaction)] }, text)
}

function renderBalance(row) {
  if (row.balanceAfter === null || row.balanceAfter === undefined) {
    return h('span', { class: 'fin-amount' }, '—')
  }
  return h('span', { class: 'fin-amount' }, money(row.balanceAfter, singleAccountCurrency.value))
}

function renderActions(row) {
  return h('div', { class: 'transaction-grid__actions' }, [
    h(
      ZnButton,
      {
        variant: 'text',
        iconOnly: true,
        'aria-label': t('common.edit'),
        title: t('common.edit'),
        onClick: () => emit('edit', row)
      },
      { default: () => h(ZnIcon, { name: 'edit', size: 20 }) }
    ),
    h(
      ZnButton,
      {
        variant: 'text',
        iconOnly: true,
        'aria-label': t('common.delete'),
        title: t('common.delete'),
        onClick: () => emit('delete', row)
      },
      { default: () => h(ZnIcon, { name: 'delete', size: 20 }) }
    )
  ])
}

const columns = computed(() => {
  const result = [
    { key: 'date', label: t('transactions.date'), type: 'date', sortable: true },
    { key: 'description', label: t('transactions.description'), type: 'text', sortable: true }
  ]

  if (!props.lockedAccountId) {
    result.push({ key: 'account', label: t('transactions.account'), type: 'text', sortable: true })
  }
  if (!props.lockedType) {
    result.push({ key: 'typeLabel', label: t('transactions.type'), type: 'text', sortable: true })
  }

  result.push({
    key: 'registeredBy',
    label: t('transactions.registeredBy'),
    type: 'custom-render',
    sortable: true,
    render: renderUser
  })

  result.push({
    key: 'amountValue',
    label: t('transactions.amount'),
    type: 'custom-render',
    sortable: true,
    render: renderAmount
  })
  if (singleAccountId.value) {
    result.push({
      key: 'balanceAfter',
      label: t('transactions.balanceAfter'),
      type: 'custom-render',
      sortable: true,
      render: renderBalance
    })
  }

  result.push({
    key: 'actions',
    label: '',
    type: 'custom-render',
    sortable: false,
    render: renderActions
  })

  return result
})

const filters = computed(() => {
  const result = []

  if (!props.lockedAccountId && props.accounts.length > 0) {
    result.push({
      key: 'account',
      label: t('transactions.filterAccount'),
      type: 'select',
      options: accountOptions(props.accounts),
      match: (value, row) => !value || row.accountIds.includes(Number(value))
    })
  }

  if (!props.lockedType) {
    result.push({
      key: 'type',
      label: t('transactions.filterType'),
      type: 'select',
      options: Object.values(TRANSACTION_TYPES).map((value) => ({
        value,
        label: t(`types.${value}`)
      }))
    })
  }

  result.push({
    key: 'registeredBy',
    label: t('transactions.filterRegisteredBy'),
    type: 'select',
    // El desplegable reutiliza el patrón de lista: avatar (o icono) y nombre.
    options: props.users.map((user) => {
      const avatar = userAvatarSrc(user)
      return {
        value: user.id,
        label: userName(user.id),
        avatar,
        icon: avatar ? '' : userAvatarIcon(user)
      }
    }),
    match: (value, row) => !value || row.registeredById === Number(value)
  })

  result.push({
    key: 'description',
    label: t('transactions.description'),
    type: 'text',
    placeholder: t('transactions.filterSearch')
  })

  result.push({
    key: 'date',
    label: t('transactions.filterDate'),
    type: 'date-range'
  })

  return result
})

const grid = useDataGrid({
  data: rows,
  columns,
  filters,
  pageSize: 10,
  initialSort: { key: 'date', direction: 'desc' }
})

watch(
  () => grid.filterValues.account,
  (value) => {
    const id = Number(value)
    accountFilterId.value = Number.isFinite(id) && id > 0 ? id : null
  },
  { flush: 'sync' }
)

const emptyText = computed(() =>
  props.transactions.length === 0 ? t('transactions.gridEmpty') : t('transactions.noResults')
)

watch(
  () => props.initialAccountId,
  (value) => {
    if (props.lockedAccountId) return
    grid.setFilter('account', value ? Number(value) : '')
  },
  { immediate: true }
)
</script>

<style scoped>
.transaction-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.transaction-grid :deep(.transaction-grid__actions) {
  display: flex;
  justify-content: flex-end;
  gap: 2px;
}

/* The transfers are neutral: no income/expense color. */
.transaction-grid :deep(.fin-user) {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.transaction-grid :deep(.fin-user__name) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.transaction-grid :deep(.fin-amount) {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
</style>
