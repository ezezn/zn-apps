<template>
  <ZnScreen :title="t('home.title')" :subtitle="headerSubtitle">
    <template #actions>
      <ZnButton variant="filled" @click="openCreate">
        <template #icon>
          <ZnIcon name="add" :size="18" />
        </template>
        {{ t('transactions.add') }}
      </ZnButton>
    </template>

    <div class="fin-page">
      <!-- Summary dashlets in a swiper: the balance is always the first slide. -->
      <ZnSwiper
        :per-view="2"
        indicator-variant="lines"
        :aria-label="t('home.summaryTitle')"
        :labels="swiperLabels"
      >
        <ZnDashletCounter
          v-for="dashlet in summaryDashlets"
          :key="dashlet.key"
          :value="dashlet.value"
          :label="dashlet.label"
          :subtitle="dashlet.subtitle"
          :icon="dashlet.icon"
          :variant="dashlet.variant"
          filled
        />
      </ZnSwiper>

      <!-- Section: account balances -->
      <ZnSection :title="t('home.accountBalancesTitle')" :columns="1">
        <template v-if="accountDashletEntries.length > 0">
          <ZnSwiper
            :per-view="2"
                indicator-variant="lines"
            :aria-label="t('home.accountBalancesTitle')"
            :labels="swiperLabels"
          >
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
          </ZnSwiper>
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
        <ZnList
          v-if="transactionsStore.sorted.length > 0"
          class="fin-recent-list"
          condensed
          divided
          :aria-label="t('home.latestTitle')"
        >
          <ZnListItem
            v-for="transaction in transactionsStore.sorted.slice(0, 5)"
            :key="transaction.id"
            :label="transaction.description"
            :supporting-text="movementMeta(transaction)"
          >
            <template #leading>
              <UserAvatar :user="userOf(transaction.registeredBy)" :size="32" />
            </template>
            <template #trailing>
              <span class="fin-amount">
                {{ money(transaction.amount, transactionCurrency(transaction)) }}
              </span>
            </template>
          </ZnListItem>
        </ZnList>
        <EmptyState
          v-else
          icon="history"
          :title="t('home.noTransactions')"
          :description="t('home.noTransactionsHint')"
          :action-label="t('home.addFirstTransaction')"
          @action="openCreate"
        />
      </ZnSection>

      <!-- Section: scheduled payments of the current month -->
      <ZnSection :title="t('home.scheduledThisMonthTitle')" :columns="1">
        <ZnAlert
          v-if="overdue.length > 0"
          variant="warning"
          :model-value="true"
          :dismissible="false"
        >
          {{ t('home.overdueMessage', { count: overdue.length }) }}
        </ZnAlert>

        <div v-if="monthRows.length > 0" class="fin-scheduled-list">
          <button
            v-for="row in monthRows"
            :key="row.entry.id"
            type="button"
            class="home-upcoming"
            :class="{ 'home-upcoming--paid': row.paid }"
            @click="goScheduled"
          >
            <span class="home-upcoming__icon">
              <ZnIcon name="payments" :size="22" />
            </span>
            <span class="home-upcoming__text">
              <strong>{{ row.entry.name }}</strong>
              <span>{{ row.paid ? paidLabel(row.entry) : dueLabel(row.entry) }}</span>
            </span>
            <span class="home-upcoming__amount">{{ money(row.entry.approximateAmount, accountCurrencyOf(row.entry.accountId)) }}</span>
            <ZnChip
              v-if="row.paid"
              :label="t('home.paid')"
              scheme="success"
              size="small"
            />
            <ZnChip
              v-else-if="isOverdue(row.entry)"
              :label="t('scheduled.overdue')"
              variant="filter"
              selected
              size="small"
            />
            <ZnChip
              v-else-if="isDueToday(row.entry)"
              :label="t('scheduled.dueToday')"
              variant="filter"
              size="small"
            />
          </button>
        </div>
        <EmptyState
          v-else
          icon="event_repeat"
          :title="hasScheduled ? t('home.upcomingEmptyMonth') : t('home.upcomingEmpty')"
          :description="hasScheduled ? t('home.upcomingEmptyMonthHint') : t('home.scheduleHint')"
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
import {
  ZnAlert,
  ZnButton,
  ZnChip,
  ZnIcon,
  ZnList,
  ZnListItem,
  ZnScreen,
  ZnSection
} from '@zn-apps/ui-core'
import { ZnDashletCounter } from '@zn-apps/ui-data-dashlet'
import { ZnSwiper } from '@zn-apps/ui-swiper'
import { i18n } from '../i18n/index.js'
import { useFinanceData } from '../composables/useFinanceData.js'
import { useMoney } from '../composables/useMoney.js'
import { transactionAccountIds } from '../helpers/transactions.js'
import { useTotalBalanceLabel } from '../composables/useTotalBalanceLabel.js'
import { balanceTotalsByCurrency, emptySummary } from '../helpers/balances.js'
import { accountSummaryEntries, accountTypeIcon, accountTypeLabelKey } from '../helpers/accounts.js'
import { startOfMonthISO, todayISO, formatDate } from '../helpers/dates.js'
import { isDueToday, isOverdue, lastPaidAt, monthScheduled, overdueScheduled } from '../helpers/scheduled.js'
import { runBalanceTask } from '../workers/balanceClient.js'
import EmptyState from '../components/EmptyState.vue'
import UserAvatar from '../components/UserAvatar.vue'

const t = (...args) => i18n.global.t(...args)
const router = useRouter()
const { money, currencyFor, defaultCurrency } = useMoney()
const { accountsStore, transactionsStore, scheduledStore, usersStore, loadAll } = useFinanceData()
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

const swiperLabels = computed(() => ({
  previous: t('common.previousSlide'),
  next: t('common.nextSlide'),
  slide: t('common.goToSlide')
}))

/**
 * One flat list of summary dashlets for the swiper. Each currency starts with
 * its total balance, the most important datum of the screen; the monthly
 * income and expenses follow the default currency balances.
 */
const summaryDashlets = computed(() =>
  currencyTotals.value.flatMap((group, index) => {
    const items = [
      {
        key: `${group.currency}-balance`,
        value: money(group.total, group.currency),
        label: groupLabel('home.balance', group),
        icon: 'account_balance_wallet',
        variant: 'primary'
      },
      {
        key: `${group.currency}-available`,
        value: money(group.available, group.currency),
        label: groupLabel('home.available', group),
        icon: 'savings',
        variant: 'primary'
      },
      {
        key: `${group.currency}-reserve`,
        value: money(group.reserve, group.currency),
        label: groupLabel('home.reserves', group),
        icon: 'account_balance',
        variant: 'warning'
      }
    ]

    if (index === 0) {
      items.push(
        {
          key: 'income',
          value: money(summary.value.income),
          label: t('home.incomeMonth'),
          icon: 'trending_up',
          variant: 'success'
        },
        {
          key: 'expenses',
          value: money(summary.value.expenses),
          label: t('home.expensesMonth'),
          icon: 'trending_down',
          variant: 'error'
        }
      )
    }

    items.push({
      key: `${group.currency}-count`,
      value: String(group.count),
      label: groupLabel('home.accountsCount', group),
      icon: 'account_balance_wallet',
      variant: 'info'
    })

    return items
  })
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

/** Home lists only the current month: pending occurrences then paid ones. */
const monthEntries = computed(() => monthScheduled(scheduledStore.scheduled))
const hasScheduled = computed(() => scheduledStore.scheduled.length > 0)
const monthRows = computed(() =>
  [
    ...monthEntries.value.pending.map((entry) => ({ entry, paid: false })),
    ...monthEntries.value.paid.map((entry) => ({ entry, paid: true }))
  ].slice(0, 5)
)
const overdue = computed(() => overdueScheduled(scheduledStore.scheduled))

function userOf(userId) {
  return usersStore.users.find((user) => user.id === Number(userId)) || null
}

/** Supporting line of a movement: date plus the user who registered it. */
function movementMeta(transaction) {
  const date = formatDate(transaction.date, i18n.global.locale.value)
  const author = userOf(transaction.registeredBy)?.name
  return author ? `${date} · ${author}` : date
}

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

/** A paid entry states when it was paid, not its next due date. */
function paidLabel(entry) {
  const paidAt = lastPaidAt(entry) || entry.dueDate
  return t('home.paidOn', { date: formatDate(paidAt, i18n.global.locale.value) })
}

function goScheduled() {
  router.push('/scheduled')
}

function goAccounts() {
  router.push('/accounts')
}

function openCreate() {
  // Transactions abre el diálogo de alta con esta marca de la URL.
  router.push({ path: '/transactions', query: { create: '1' } })
}

onMounted(() => {
  loadAll()
})
</script>

<style scoped>
/* Latest movements: ZnList/ZnListItem, with the author's avatar as leading. */
.fin-recent-list {
  margin: 0 -16px;
}

.fin-scheduled-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.fin-scheduled-list > * {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--md-surface-container-low, var(--md-surface));
}

.fin-amount,
.fin-scheduled-amount {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  font-weight: 500;
}

.fin-scheduled-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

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

/* Already paid this month: the card carries the success role. */
.home-upcoming--paid {
  border-color: transparent;
  background: var(--md-success-container);
  color: var(--md-on-success-container);
}

.home-upcoming--paid:hover {
  background: color-mix(in srgb, var(--md-on-success-container) 8%, var(--md-success-container));
}

.home-upcoming--paid .home-upcoming__icon {
  color: inherit;
}

.home-upcoming--paid .home-upcoming__text span {
  color: inherit;
  opacity: 0.85;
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
