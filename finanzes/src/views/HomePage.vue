<template>
  <ZnScreen :title="t('home.title')" :subtitle="headerSubtitle">
    <div class="fin-page">
      <!-- General balance dashlets -->
      <div class="fin-dashlets">
        <ZnDashletCounter
          :value="money(summary.income)"
          :label="t('home.incomeMonth')"
          icon="trending_up"
          variant="success"
          filled
        />
        <ZnDashletCounter
          :value="money(summary.expenses)"
          :label="t('home.expensesMonth')"
          icon="trending_down"
          variant="error"
          filled
        />
      </div>

      <!-- One set of balance dashlets per currency in use, default first -->
      <div
        v-for="group in currencyTotals"
        :key="group.currency"
        class="fin-dashlets"
      >
        <ZnDashletCounter
          :value="money(group.total, group.currency)"
          :label="groupLabel('home.balance', group)"
          icon="account_balance_wallet"
          variant="primary"
          filled
        />
        <ZnDashletCounter
          :value="money(group.available, group.currency)"
          :label="groupLabel('home.available', group)"
          icon="savings"
          variant="primary"
          filled
        />
        <ZnDashletCounter
          :value="money(group.reserve, group.currency)"
          :label="groupLabel('home.reserves', group)"
          icon="account_balance"
          variant="warning"
          filled
        />
        <ZnDashletCounter
          :value="String(group.count)"
          :label="groupLabel('home.accountsCount', group)"
          icon="account_balance_wallet"
          variant="info"
          filled
        />
      </div>

      <!-- Section: account balances -->
      <ZnSection
        :title="t('home.accountBalancesTitle')"
        :columns="accountDashletEntries.length > 0 ? 2 : 1"
      >
        <template v-if="accountDashletEntries.length > 0">
          <ZnDashletCounter
            v-for="account in accountDashletEntries"
            :key="account.id"
            :value="money(account.balance, account.currency)"
            :label="account.name"
            :subtitle="account.subtitle"
            :icon="accountTypeIcon(account.type)"
            :variant="account.isReserve ? 'warning' : 'primary'"
            filled
          />
        </template>
        <EmptyState
          v-else
          icon="account_balance_wallet"
          :title="t('home.noAccountsTitle')"
          :description="t('home.noAccountsHint')"
          :action-label="t('home.createAccount')"
          @action="goAccounts"
        />
      </ZnSection>

      <!-- Section: latest transactions -->
      <ZnSection :title="t('home.latestTitle')" :columns="1">
        <div v-if="transactionsStore.sorted.length > 0" class="fin-recent-list">
          <div
            v-for="transaction in transactionsStore.sorted.slice(0, 5)"
            :key="transaction.id"
            class="fin-recent-item"
          >
            <span class="fin-recent-amount">{{ money(transaction.amount, transactionCurrency(transaction)) }}</span>
            <span class="fin-recent-description">{{ transaction.description }}</span>
            <span class="fin-recent-date">{{ formatDate(transaction.date, i18n.global.locale.value) }}</span>
          </div>
        </div>
        <EmptyState
          v-else
          icon="history"
          :title="t('home.noTransactions')"
          :description="t('home.noTransactionsHint')"
          :action-label="t('home.addFirstTransaction')"
          @action="openCreate"
        />
      </ZnSection>

      <!-- Section: scheduled transactions -->
      <ZnSection :title="t('home.scheduledTitle')" :columns="1">
        <ZnAlert
          v-if="overdue.length > 0"
          variant="warning"
          :model-value="true"
          :dismissible="false"
        >
          {{ t('home.overdueMessage', { count: overdue.length }) }}
        </ZnAlert>

        <div v-if="scheduledStore.scheduled.length > 0" class="fin-scheduled-list">
          <button
            v-for="entry in upcomingPreview"
            :key="entry.id"
            type="button"
            class="home-upcoming"
            @click="goScheduled"
          >
            <span class="home-upcoming__icon">
              <ZnIcon name="payments" :size="22" />
            </span>
            <span class="home-upcoming__text">
              <strong>{{ entry.name }}</strong>
              <span>{{ dueLabel(entry) }}</span>
            </span>
            <span class="home-upcoming__amount">{{ money(entry.approximateAmount, accountCurrencyOf(entry.accountId)) }}</span>
            <ZnChip
              v-if="isOverdue(entry)"
              :label="t('scheduled.overdue')"
              variant="filter"
              selected
              size="small"
            />
            <ZnChip
              v-else-if="isDueToday(entry)"
              :label="t('scheduled.dueToday')"
              variant="filter"
              size="small"
            />
          </button>
        </div>
        <EmptyState
          v-else
          icon="event_repeat"
          :title="t('home.upcomingEmpty')"
          :description="t('home.scheduleHint')"
          :action-label="t('home.schedulePayment')"
          @action="goScheduled"
        />
      </ZnSection>
    </div>
  </ZnScreen>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ZnAlert, ZnButton, ZnChip, ZnIcon, ZnScreen, ZnSection } from '@zn-apps/ui-core'
import { ZnDashletCounter } from '@zn-apps/ui-data-dashlet'
import { i18n } from '../i18n/index.js'
import { useFinanceData } from '../composables/useFinanceData.js'
import { useMoney } from '../composables/useMoney.js'
import { transactionAccountIds } from '../helpers/transactions.js'
import { useTotalBalanceLabel } from '../composables/useTotalBalanceLabel.js'
import { balanceTotalsByCurrency, emptySummary } from '../helpers/balances.js'
import { accountSummaryEntries, accountTypeIcon, accountTypeLabelKey } from '../helpers/accounts.js'
import { startOfMonthISO, todayISO, formatDate } from '../helpers/dates.js'
import { isDueToday, isOverdue, overdueScheduled, upcomingScheduled } from '../helpers/scheduled.js'
import { runBalanceTask } from '../workers/balanceClient.js'
import EmptyState from '../components/EmptyState.vue'

const t = (...args) => i18n.global.t(...args)
const router = useRouter()
const { money, currencyFor, defaultCurrency } = useMoney()
const { accountsStore, transactionsStore, scheduledStore, loadAll } = useFinanceData()
const totalBalanceLabel = useTotalBalanceLabel()
const headerSubtitle = computed(() => `${t('home.subtitle')} · ${totalBalanceLabel.value}`)

const summary = ref(emptySummary())
let summaryToken = 0

watch(
  () => transactionsStore.transactions,
  async (transactions) => {
    const token = ++summaryToken
    const result = await runBalanceTask('summary', {
      transactions,
      from: startOfMonthISO(),
      to: todayISO()
    })
    if (token === summaryToken) summary.value = result || emptySummary()
  },
  { immediate: true }
)

const currencyTotals = computed(() =>
  balanceTotalsByCurrency(
    accountsStore.accounts,
    (accountId) => accountsStore.ownBalance(accountId),
    defaultCurrency.value
  )
)

/** Extra currencies are named in the label so the rows are distinguishable. */
function groupLabel(key, group) {
  const label = t(key)
  return group.currency === defaultCurrency.value ? label : `${label} (${group.currency})`
}

const accountDashletEntries = computed(() =>
  accountSummaryEntries(accountsStore.accounts).map(({ account, parent }) => ({
    id: account.id,
    name: account.name,
    type: account.type,
    balance: accountsStore.ownBalance(account.id),
    currency: account.currency,
    isReserve: account.isReserve,
    subtitle: account.isReserve
      ? t('home.reserveOf', { name: (parent || account).name })
      : parent
        ? t('home.secondaryOf', { name: parent.name })
        : t(accountTypeLabelKey(account.type))
  }))
)

const upcoming = computed(() => upcomingScheduled(scheduledStore.scheduled))
const upcomingPreview = computed(() => upcoming.value.slice(0, 5))
const overdue = computed(() => overdueScheduled(scheduledStore.scheduled))

function accountCurrencyOf(accountId) {
  return currencyFor(
    accountsStore.accounts.find((account) => Number(account.id) === Number(accountId))
  )
}

/** A transfer is stated in the origin account currency. */
function transactionCurrency(transaction) {
  const [accountId] = transactionAccountIds(transaction)
  return accountCurrencyOf(accountId)
}

function dueLabel(entry) {
  return entry.dueDate === todayISO()
    ? t('home.dueToday')
    : t('home.dueDate', { date: formatDate(entry.dueDate, i18n.global.locale.value) })
}

function goScheduled() {
  router.push('/scheduled')
}

function goAccounts() {
  router.push('/accounts')
}

function openCreate() {
  router.push('/transactions')
}

onMounted(() => {
  loadAll()
})
</script>

<style scoped>
.fin-dashlets {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
}

.fin-recent-list,
.fin-scheduled-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.fin-recent-item,
.fin-scheduled-list > * {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--md-surface-container-low, var(--md-surface));
}

.fin-recent-amount,
.fin-scheduled-amount {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  font-weight: 500;
}

.fin-recent-description,
.fin-scheduled-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fin-recent-date,
.fin-scheduled-due {
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  white-space: nowrap;
}

.home-upcoming {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--md-outline-variant, var(--md-outline));
  border-radius: 12px;
  background: var(--md-surface-container-low, var(--md-surface));
  color: var(--md-on-surface);
  font: inherit;
  text-align: start;
  cursor: pointer;
}

.home-upcoming:hover {
  background: var(--md-surface-container-highest);
}

.home-upcoming__icon {
  display: inline-flex;
  color: var(--md-primary);
}

.home-upcoming__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  margin-right: auto;
}

.home-upcoming__text span {
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
}

.home-upcoming__amount {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
</style>
