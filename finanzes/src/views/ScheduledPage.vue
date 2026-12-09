<template>
  <ZnScreen :title="t('scheduled.title')" :subtitle="totalBalanceLabel">
    <template #actions>
      <ZnButton variant="filled" @click="openCreate">
        <template #icon>
          <ZnIcon name="add" :size="18" />
        </template>
        {{ t('scheduled.add') }}
      </ZnButton>
    </template>

    <div class="fin-page">
      <div class="fin-dashlets">
        <ZnDashletCounter
          :value="String(pending.length)"
          :label="t('scheduled.pendingThisMonth')"
          icon="event_repeat"
          variant="info"
          filled
        />
        <ZnDashletCounter
          :value="String(paid.length)"
          :label="t('scheduled.paidThisMonth')"
          icon="payments"
          variant="success"
          filled
        />
        <ZnDashletCounter
          :value="String(overdue.length)"
          :label="t('scheduled.overdue')"
          icon="calendar_month"
          variant="error"
          filled
        />
        <ZnDashletCounter
          :value="money(totalPending)"
          :label="t('scheduled.approximateAmount')"
          icon="payments"
          variant="primary"
          filled
        />
      </div>

      <EmptyState
        v-if="scheduledStore.isEmpty"
        icon="event_repeat"
        :title="t('scheduled.empty')"
        :description="requiresAccount ? t('scheduled.requiresAccount') : t('scheduled.emptyHint')"
        :action-label="requiresAccount ? t('scheduled.viewAccounts') : t('scheduled.add')"
        @action="requiresAccount ? goAccounts() : openCreate()"
      />

      <template v-else>
        <ZnSection
          v-for="group in groups"
          :key="group.key"
          :title="group.title"
          :columns="1"
        >
          <p v-if="group.rows.length === 0" class="fin-empty">
            {{ t('scheduled.thisMonthEmpty') }}
          </p>

          <div v-else class="scheduled-list">
            <ZnCard
              v-for="row in group.rows"
              :key="row.entry.id"
              variant="filled"
              :scheme="row.paid ? 'success' : 'default'"
            >
              <button
                type="button"
                class="scheduled-card__header"
                :aria-expanded="expandedId === row.entry.id"
                @click="toggle(row.entry.id)"
              >
                <ZnIcon name="event_repeat" :size="28" />

                <span class="scheduled-card__titles">
                  <strong>{{ row.entry.name }}</strong>
                  <span>
                    {{ t(frequencyLabelKey(row.entry.frequency)) }} ·
                    {{ row.paid ? paidOnLabel(row.entry) : t('home.dueDate', { date: formatDate(row.entry.dueDate, i18n.global.locale.value) }) }}
                  </span>
                </span>

                <ZnChip
                  v-if="row.paid"
                  :label="t('scheduled.statusPaid')"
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

                <span class="scheduled-card__amount">{{ money(row.entry.approximateAmount, currencyForAccount(row.entry.accountId)) }}</span>

                <ZnIcon :name="expandedId === row.entry.id ? 'expand_less' : 'expand_more'" :size="22" />
              </button>

              <div v-if="expandedId === row.entry.id" class="scheduled-card__body">
                <dl class="scheduled-details">
                  <div>
                    <dt>{{ t('scheduled.frequency') }}</dt>
                    <dd>{{ t(frequencyLabelKey(row.entry.frequency)) }}</dd>
                  </div>
                  <div>
                    <dt>{{ t('scheduled.nextDue') }}</dt>
                    <dd>{{ formatDate(row.entry.dueDate, i18n.global.locale.value) }}</dd>
                  </div>
                  <div>
                    <dt>{{ t('scheduled.account') }}</dt>
                    <dd>{{ accountName(row.entry.accountId) }}</dd>
                  </div>
                  <div v-if="row.entry.type === 'transfer'">
                    <dt>{{ t('scheduled.destinationAccount') }}</dt>
                    <dd>{{ accountName(row.entry.destinationAccountId) }}</dd>
                  </div>
                  <div>
                    <dt>{{ t('scheduled.status') }}</dt>
                    <dd>
                      {{ row.paid ? t('scheduled.statusPaid') : t('scheduled.statusPending') }}
                    </dd>
                  </div>
                </dl>

                <section class="scheduled-card__section">
                  <h3 class="scheduled-card__section-title">{{ t('scheduled.paymentsTitle') }}</h3>
                  <p v-if="!row.entry.payments?.length" class="fin-empty">
                    {{ t('scheduled.paymentsEmpty') }}
                  </p>
                  <ul v-else class="scheduled-payments">
                    <li v-for="payment in lastPayments(row.entry)" :key="`${row.entry.id}-${payment.paidAt}-${payment.transactionId}`">
                      <span>{{ formatDate(payment.paidAt, i18n.global.locale.value) }}</span>
                      <span>{{ money(payment.amount, currencyForAccount(row.entry.accountId)) }}</span>
                    </li>
                  </ul>
                </section>

                <section v-if="row.entry.payments?.length" class="scheduled-card__section">
                  <h3 class="scheduled-card__section-title">{{ t('scheduled.chartTitle') }}</h3>
                  <ZnChart
                    :data="paymentRows(row.entry)"
                    :config="chartConfig"
                    :empty-text="t('charts.empty')"
                    :aria-label="t('scheduled.chartTitle')"
                  />
                </section>

                <div class="fin-actions">
                  <ZnButton v-if="!row.paid" variant="filled" @click="openPayment(row.entry)">
                    <template #icon>
                      <ZnIcon name="payments" :size="18" />
                    </template>
                    {{ t('scheduled.pay') }}
                  </ZnButton>
                  <ZnButton variant="text" @click="openEdit(row.entry)">
                    <template #icon>
                      <ZnIcon name="edit" :size="18" />
                    </template>
                    {{ t('common.edit') }}
                  </ZnButton>
                  <ZnButton variant="text" @click="removeScheduled(row.entry)">
                    <template #icon>
                      <ZnIcon name="delete" :size="18" />
                    </template>
                    {{ t('common.delete') }}
                  </ZnButton>
                </div>
              </div>
            </ZnCard>
          </div>
        </ZnSection>
      </template>

      <ScheduledDialog
        v-model="dialogOpen"
        :scheduled="editing"
        :accounts="accountsStore.accounts"
        :owner-id="activeUser?.id ?? null"
        :saving="scheduledStore.saving"
        @submit="submit"
      />

      <PaymentDialog
        v-model="paymentOpen"
        :scheduled="payingEntry"
        :accounts="accountsStore.accounts"
        :saving="scheduledStore.saving"
        @submit="submitPayment"
      />
    </div>
  </ZnScreen>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  ZnButton,
  ZnCard,
  ZnChip,
  ZnIcon,
  ZnScreen,
  ZnSection,
  useDialogs
} from '@zn-apps/ui-core'
import { ZnChart } from '@zn-apps/ui-data-charts'
import { ZnDashletCounter } from '@zn-apps/ui-data-dashlet'
import { i18n } from '../i18n/index.js'
import { useFinanceData } from '../composables/useFinanceData.js'
import { useMoney } from '../composables/useMoney.js'
import { useTotalBalanceLabel } from '../composables/useTotalBalanceLabel.js'
import { useActiveUser } from '../composables/useActiveUser.js'
import { formatDate, formatShortDate } from '../helpers/dates.js'
import { roundMoney } from '../helpers/money.js'
import {
  frequencyLabelKey,
  isDueToday,
  isOverdue,
  lastPaidAt,
  monthScheduled,
  overdueScheduled,
  paymentChartRows
} from '../helpers/scheduled.js'
import ScheduledDialog from '../components/ScheduledDialog.vue'
import PaymentDialog from '../components/PaymentDialog.vue'
import EmptyState from '../components/EmptyState.vue'

const t = (...args) => i18n.global.t(...args)
const router = useRouter()
const { money, currencyFor } = useMoney()
const { confirm } = useDialogs()
const { activeUser } = useActiveUser()
const { accountsStore, scheduledStore, loadAll } = useFinanceData()
const totalBalanceLabel = useTotalBalanceLabel()

const expandedId = ref(null)
const dialogOpen = ref(false)
const paymentOpen = ref(false)
const editing = ref(null)
const payingEntry = ref(null)

const requiresAccount = computed(() => accountsStore.accounts.length === 0)
/** Month view: pending occurrences due this month and entries paid this month. */
const monthEntries = computed(() => monthScheduled(scheduledStore.scheduled))
const pending = computed(() => monthEntries.value.pending)
const paid = computed(() => monthEntries.value.paid)
const overdue = computed(() => overdueScheduled(scheduledStore.scheduled))
const totalPending = computed(() =>
  roundMoney(pending.value.reduce((sum, entry) => sum + entry.approximateAmount, 0))
)

/**
 * One section for the current month (always present) plus the series whose
 * next occurrence falls outside it, so they stay reachable.
 */
const groups = computed(() => {
  const rows = [
    ...pending.value.map((entry) => ({ entry, paid: false })),
    ...paid.value.map((entry) => ({ entry, paid: true }))
  ]
  const list = [{ key: 'month', title: t('scheduled.thisMonthTitle'), rows }]
  if (monthEntries.value.later.length > 0) {
    list.push({
      key: 'later',
      title: t('scheduled.laterTitle'),
      rows: monthEntries.value.later.map((entry) => ({ entry, paid: false }))
    })
  }
  return list
})

const chartConfig = computed(() => ({
  type: 'bar',
  category: 'date',
  value: 'value',
  height: 180,
  legend: false,
  xAxis: { format: (label) => formatShortDate(label, i18n.global.locale.value) },
  yAxis: { format: (value) => money(value, expandedCurrency.value) },
  valueFormat: (value) => money(value, expandedCurrency.value),
  valueLabel: t('scheduled.paymentAmount')
}))

const expandedCurrency = computed(() => {
  const entry = scheduledStore.scheduled.find((item) => item.id === expandedId.value)
  return currencyForAccount(entry?.accountId)
})

function currencyForAccount(accountId) {
  return currencyFor(
    accountsStore.accounts.find((account) => Number(account.id) === Number(accountId))
  )
}

function accountName(accountId) {
  return accountsStore.accounts.find((account) => account.id === accountId)?.name || '—'
}

function lastPayments(entry) {
  return [...(entry.payments || [])].slice(-3).reverse()
}

function paymentRows(entry) {
  return paymentChartRows(entry, 6)
}

/** A paid entry states when it was paid, not its next due date. */
function paidOnLabel(entry) {
  const paidAt = lastPaidAt(entry) || entry.dueDate
  return t('scheduled.paidOn', { date: formatDate(paidAt, i18n.global.locale.value) })
}

function toggle(id) {
  expandedId.value = expandedId.value === id ? null : id
}

function openCreate() {
  editing.value = null
  dialogOpen.value = true
}

function goAccounts() {
  router.push('/accounts')
}

function openEdit(entry) {
  editing.value = entry
  dialogOpen.value = true
}

async function submit(payload) {
  const saved = editing.value
    ? await scheduledStore.updateScheduled(editing.value.id, payload)
    : await scheduledStore.createScheduled(payload)

  if (!saved) return
  dialogOpen.value = false
  if (!editing.value) expandedId.value = saved.id
}

function openPayment(entry) {
  payingEntry.value = entry
  paymentOpen.value = true
}

async function submitPayment(payment) {
  if (!payingEntry.value) return
  const saved = await scheduledStore.payScheduled(payingEntry.value, payment)
  if (!saved) return
  paymentOpen.value = false
  payingEntry.value = null
}

async function removeScheduled(entry) {
  const accepted = await confirm(t('scheduled.deleteConfirm', { name: entry.name }), {
    title: t('scheduled.deleteTitle'),
    confirmText: t('common.delete'),
    cancelText: t('common.cancel')
  })
  if (!accepted) return
  const removed = await scheduledStore.removeScheduled(entry.id)
  if (removed && expandedId.value === entry.id) expandedId.value = null
}

onMounted(() => {
  loadAll()
})
</script>

<style scoped>
.scheduled-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.scheduled-card__header {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--md-on-surface);
  font: inherit;
  text-align: start;
  cursor: pointer;
}

.scheduled-card__titles {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  margin-right: auto;
}

.scheduled-card__titles span {
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
}

.scheduled-card__amount {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.scheduled-card__body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--md-outline-variant, var(--md-outline));
}

.scheduled-card__section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.scheduled-card__section-title {
  margin: 0;
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.scheduled-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
  margin: 0;
}

.scheduled-details dt {
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
}

.scheduled-details dd {
  margin: 2px 0 0;
  font-weight: 500;
}

.scheduled-payments {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.scheduled-payments li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--md-outline-variant, var(--md-outline));
  font-variant-numeric: tabular-nums;
}

@media (max-width: 600px) {
  .scheduled-card__header {
    flex-wrap: wrap;
  }
}
</style>
