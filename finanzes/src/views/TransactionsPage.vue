<template>
  <ZnScreen :title="t('transactions.title')" :subtitle="totalBalanceLabel">
    <template #actions>
      <div class="fin-actions">
        <ZnButton variant="filled" @click="openCreate()">
          <template #icon>
            <ZnIcon name="add" :size="18" />
          </template>
          {{ t('transactions.add') }}
        </ZnButton>
        <ZnButton variant="outlined" @click="openCreate('debit')">
          {{ t('transactions.debitShort') }}
        </ZnButton>
        <ZnButton variant="outlined" @click="openCreate('credit')">
          {{ t('transactions.creditShort') }}
        </ZnButton>
      </div>
    </template>

    <div class="fin-page">
      <div class="fin-dashlets">
        <ZnDashletCounter
          :value="money(summary.income)"
          :label="t('transactions.income')"
          icon="trending_up"
          variant="success"
          filled
        />
        <ZnDashletCounter
          :value="money(summary.expenses)"
          :label="t('transactions.expenses')"
          icon="trending_down"
          variant="error"
          filled
        />
        <ZnDashletCounter
          :value="money(summary.total)"
          :label="t('transactions.balance')"
          icon="account_balance_wallet"
          variant="primary"
          filled
        />
      </div>

      <ZnSection :title="t('transactions.chartTitle')" :columns="1">
        <p class="fin-page__hint">{{ t('transactions.chartHint') }}</p>
        <ZnChart
          :data="chartData"
          :config="chartConfig"
          :empty-text="t('charts.empty')"
          :aria-label="t('transactions.chartTitle')"
        />
      </ZnSection>

      <ZnSection :title="t('transactions.title')" :columns="1">
        <TransactionGrid
          v-if="!transactionsStore.isEmpty"
          :transactions="transactionsStore.sorted"
          :accounts="accountsStore.accounts"
          :users="usersStore.users"
          :initial-account-id="initialAccountId"
          @edit="openEdit"
          @delete="removeTransaction"
        />

        <EmptyState
          v-else
          icon="account_balance_wallet"
          :title="requiresAccount ? t('accounts.empty') : t('transactions.empty')"
          :description="requiresAccount ? t('transactions.requiresAccount') : t('transactions.emptyHint')"
          :action-label="requiresAccount ? t('transactions.viewAccounts') : t('transactions.add')"
          @action="requiresAccount ? goAccounts() : openCreate()"
        />
      </ZnSection>

      <TransactionDialog
        v-model="dialogOpen"
        :transaction="editing"
        :type="shortcutType"
        :accounts="accountsStore.accounts"
        :registered-by="activeUser?.id ?? null"
        :saving="transactionsStore.saving"
        @submit="submit"
      />
    </div>
  </ZnScreen>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ZnButton, ZnIcon, ZnScreen, ZnSection, useDialogs } from '@zn-apps/ui-core'
import { ZnDashletCounter } from '@zn-apps/ui-data-dashlet'
import { ZnChart } from '@zn-apps/ui-data-charts'
import { i18n } from '../i18n/index.js'
import { useFinanceData } from '../composables/useFinanceData.js'
import { useMoney } from '../composables/useMoney.js'
import { useTotalBalanceLabel } from '../composables/useTotalBalanceLabel.js'
import { useActiveUser } from '../composables/useActiveUser.js'
import { emptySummary } from '../helpers/balances.js'
import { formatShortDate, lastNDates, todayISO } from '../helpers/dates.js'
import { runBalanceTask } from '../workers/balanceClient.js'
import TransactionGrid from '../components/TransactionGrid.vue'
import TransactionDialog from '../components/TransactionDialog.vue'
import EmptyState from '../components/EmptyState.vue'

const t = (...args) => i18n.global.t(...args)
const route = useRoute()
const router = useRouter()
const { money } = useMoney()
const { confirm } = useDialogs()
const { activeUser } = useActiveUser()
const { accountsStore, transactionsStore, usersStore, loadAll } = useFinanceData()
const totalBalanceLabel = useTotalBalanceLabel()

const summary = ref(emptySummary())
let summaryToken = 0

watch(
  () => transactionsStore.transactions,
  async (transactions) => {
    const token = ++summaryToken
    const result = await runBalanceTask('summary', { transactions, to: todayISO() })
    if (token === summaryToken) summary.value = result || emptySummary()
  },
  { immediate: true }
)

const chartData = computed(() => {
  const byDate = new Map((summary.value.series || []).map((point) => [point.date, point.value]))
  let last = 0
  return lastNDates(30).map((date) => {
    if (byDate.has(date)) last = byDate.get(date)
    return { date, value: last }
  })
})

const chartConfig = computed(() => ({
  type: 'area',
  category: 'date',
  value: 'value',
  height: 220,
  curve: 'smooth',
  legend: false,
  xAxis: { format: (label) => formatShortDate(label, i18n.global.locale.value) },
  yAxis: { format: (value) => money(value) },
  valueFormat: (value) => money(value),
  valueLabel: t('transactions.balance')
}))

const dialogOpen = ref(false)
const editing = ref(null)
const shortcutType = ref(null)

const requiresAccount = computed(() => accountsStore.accounts.length === 0)

const initialAccountId = computed(() => {
  const value = Number(route.query.account)
  return Number.isFinite(value) && value > 0 ? value : null
})

function goAccounts() {
  router.push('/accounts')
}

// Otras pantallas (Home) llegan con `?create=1` para abrir el alta directamente;
// la marca se consume y se quita de la URL para no reabrir el diálogo al volver.
watch(
  () => route.query.create,
  (value) => {
    if (value === undefined) return
    openCreate()
    const query = { ...route.query }
    delete query.create
    router.replace({ path: route.path, query })
  },
  { immediate: true }
)

function openCreate(type = null) {
  editing.value = null
  shortcutType.value = type
  dialogOpen.value = true
}

function openEdit(transaction) {
  editing.value = transaction
  shortcutType.value = null
  dialogOpen.value = true
}

async function submit(payload) {
  const saved = editing.value
    ? await transactionsStore.updateTransaction(editing.value.id, payload)
    : await transactionsStore.createTransaction(payload)

  if (saved) dialogOpen.value = false
}

async function removeTransaction(transaction) {
  const accepted = await confirm(t('transactions.deleteConfirm'), {
    title: t('transactions.deleteTitle'),
    confirmText: t('common.delete'),
    cancelText: t('common.cancel')
  })
  if (accepted) await transactionsStore.removeTransaction(transaction.id)
}

onMounted(() => {
  loadAll()
})
</script>
