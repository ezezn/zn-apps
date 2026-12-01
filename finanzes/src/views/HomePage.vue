<template>
  <ZnScreen :title="t('home.title')" :subtitle="t('home.subtitle')">
    <div class="fin-page">
      <ZnTabs v-model="tab" :tabs="tabs">
        <template #panel="{ tab: activeTab }">
          <div v-if="activeTab === 'transactions'" class="fin-dashlets">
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
            <ZnDashletCounter
              :value="money(summary.total)"
              :label="t('home.balance')"
              icon="account_balance_wallet"
              variant="primary"
              filled
            />
          </div>

          <div v-else class="fin-dashlets">
            <ZnDashletCounter
              :value="money(accountsStore.availableTotal)"
              :label="t('home.available')"
              icon="savings"
              variant="primary"
              filled
            />
            <ZnDashletCounter
              :value="money(accountsStore.reserveTotal)"
              :label="t('home.reserves')"
              icon="account_balance"
              variant="warning"
              filled
            />
            <ZnDashletCounter
              :value="String(accountsStore.accounts.length)"
              :label="t('home.accountsCount')"
              icon="account_balance_wallet"
              variant="info"
              filled
            />
          </div>
        </template>
      </ZnTabs>

      <ZnSection :title="t('home.upcomingTitle')" :columns="2">
        <p class="fin-page__hint zn-span-2">{{ t('home.upcomingHint') }}</p>

        <ZnAlert
          v-if="overdue.length > 0"
          class="zn-span-2"
          variant="warning"
          :model-value="true"
          :dismissible="false"
        >
          {{ t('home.overdueMessage', { count: overdue.length }) }}
        </ZnAlert>

        <EmptyState
          v-if="upcoming.length === 0 && accountsStore.accounts.length === 0"
          class="zn-span-2"
          icon="account_balance_wallet"
          :title="t('home.noAccountsTitle')"
          :description="t('home.noAccountsHint')"
          :action-label="t('home.createAccount')"
          @action="goAccounts"
        />

        <EmptyState
          v-else-if="upcoming.length === 0"
          class="zn-span-2"
          icon="event_repeat"
          :title="t('home.upcomingEmpty')"
          :description="t('home.scheduleHint')"
          :action-label="t('home.schedulePayment')"
          @action="goScheduled"
        />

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
          <span class="home-upcoming__amount">{{ money(entry.approximateAmount) }}</span>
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

        <ZnRow class="zn-span-2" padding="0" gap="8px">
          <ZnButton variant="text" @click="goScheduled">
            {{ t('home.viewScheduled') }}
          </ZnButton>
        </ZnRow>
      </ZnSection>
    </div>
  </ZnScreen>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ZnAlert, ZnButton, ZnChip, ZnIcon, ZnRow, ZnScreen, ZnSection, ZnTabs } from '@zn-apps/ui-core'
import { ZnDashletCounter } from '@zn-apps/ui-data-dashlet'
import { i18n } from '../i18n/index.js'
import { useFinanceData } from '../composables/useFinanceData.js'
import { useMoney } from '../composables/useMoney.js'
import { emptySummary } from '../helpers/balances.js'
import { startOfMonthISO, todayISO, formatDate } from '../helpers/dates.js'
import { isDueToday, isOverdue, overdueScheduled, upcomingScheduled } from '../helpers/scheduled.js'
import { runBalanceTask } from '../workers/balanceClient.js'
import EmptyState from '../components/EmptyState.vue'

const t = (...args) => i18n.global.t(...args)
const router = useRouter()
const { money } = useMoney()
const { accountsStore, transactionsStore, scheduledStore, loadAll } = useFinanceData()

const tab = ref('transactions')
const tabs = computed(() => [
  { value: 'transactions', label: t('home.tabTransactions') },
  { value: 'accounts', label: t('home.tabAccounts') }
])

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

const upcoming = computed(() => upcomingScheduled(scheduledStore.scheduled))
const upcomingPreview = computed(() => upcoming.value.slice(0, 5))
const overdue = computed(() => overdueScheduled(scheduledStore.scheduled))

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

onMounted(() => {
  loadAll()
})
</script>

<style scoped>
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
