<template>
  <ZnScreen :title="t('accounts.title')">
    <template #actions>
      <ZnButton variant="filled" @click="openCreate">
        <template #icon>
          <ZnIcon name="add" :size="18" />
        </template>
        {{ t('accounts.add') }}
      </ZnButton>
    </template>

    <div class="fin-page">
      <div class="fin-dashlets">
        <ZnDashletCounter
          :value="money(accountsStore.availableTotal)"
          :label="t('accounts.available')"
          icon="savings"
          variant="primary"
          filled
        />
        <ZnDashletCounter
          :value="money(accountsStore.reserveTotal)"
          :label="t('accounts.reserves')"
          icon="account_balance"
          variant="warning"
          filled
        />
        <ZnDashletCounter
          :value="money(accountsStore.totalBalance)"
          :label="t('accounts.total')"
          icon="account_balance_wallet"
          variant="info"
          filled
        />
      </div>

      <EmptyState
        v-if="accountsStore.isEmpty"
        icon="account_balance_wallet"
        :title="t('accounts.empty')"
        :description="t('accounts.emptyHint')"
        :action-label="t('accounts.add')"
        @action="openCreate"
      />

      <div v-else class="accounts-list">
        <ZnCard v-for="account in orderedAccounts" :key="account.id" variant="filled">
          <button
            type="button"
            class="account-card__header"
            :aria-expanded="expandedId === account.id"
            @click="toggle(account.id)"
          >
            <ZnIcon :name="account.logo || accountTypeIcon(account.type)" :size="28" />

            <span class="account-card__titles">
              <strong>{{ account.name }}</strong>
              <span>
                {{ t(accountTypeLabelKey(account.type)) }}
                <template v-if="account.parentId">
                  · {{ t('accounts.childOf', { name: parentName(account) }) }}
                </template>
              </span>
            </span>

            <ZnChip v-if="account.isReserve" :label="t('accounts.reserve')" size="small" />

            <span class="account-card__amounts">
              <strong>{{ money(displayBalance(account)) }}</strong>
              <span>
                {{ account.parentId ? t('accounts.ownBalance') : t('accounts.familyBalance') }}
              </span>
            </span>

            <ZnIcon :name="expandedId === account.id ? 'expand_less' : 'expand_more'" :size="22" />
          </button>

          <div v-if="expandedId === account.id" class="account-card__body">
            <div class="fin-dashlets">
              <ZnDashletCounter
                :value="money(accountsStore.ownBalance(account.id))"
                :label="t('accounts.ownBalance')"
                icon="account_balance_wallet"
                variant="primary"
                filled
              />
              <ZnDashletCounter
                v-if="!account.parentId"
                :value="money(accountsStore.familyBalance(account))"
                :label="t('accounts.familyBalance')"
                icon="savings"
                variant="neutral"
                filled
              />
            </div>

            <section class="account-card__section">
              <h3 class="account-card__section-title">{{ t('accounts.last30Days') }}</h3>
              <ZnChart
                :data="chartData"
                :config="chartConfig"
                :empty-text="t('charts.empty')"
                :aria-label="t('accounts.last30Days')"
              />
            </section>

            <section class="account-card__section">
              <h3 class="account-card__section-title">{{ t('accounts.lastMovements') }}</h3>
              <p v-if="movements.length === 0" class="fin-empty">
                {{ t('accounts.movementsEmpty') }}
              </p>
              <ul v-else class="account-movements">
                <li v-for="movement in movements" :key="movement.id" class="account-movements__item">
                  <span class="account-movements__date">
                    {{ formatDate(movement.date, i18n.global.locale.value) }}
                  </span>
                  <span class="account-movements__description">{{ movement.description }}</span>
                  <span :class="['fin-amount', amountClass(movement)]">
                    {{ movementText(movement) }}
                  </span>
                </li>
              </ul>

              <div class="fin-actions">
                <ZnButton variant="text" @click="viewAll(account)">
                  {{ t('common.viewAll') }}
                </ZnButton>
                <ZnButton variant="text" @click="openEdit(account)">
                  <template #icon>
                    <ZnIcon name="edit" :size="18" />
                  </template>
                  {{ t('common.edit') }}
                </ZnButton>
                <ZnButton variant="text" @click="removeAccount(account)">
                  <template #icon>
                    <ZnIcon name="delete" :size="18" />
                  </template>
                  {{ t('common.delete') }}
                </ZnButton>
              </div>
            </section>
          </div>
        </ZnCard>
      </div>

      <AccountDialog
        v-model="dialogOpen"
        :account="editing"
        :accounts="accountsStore.accounts"
        :users="usersStore.users"
        :owner-id="activeUser?.id ?? null"
        :saving="accountsStore.saving"
        @submit="submit"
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
  useDialogs
} from '@zn-apps/ui-core'
import { ZnChart } from '@zn-apps/ui-data-charts'
import { ZnDashletCounter } from '@zn-apps/ui-data-dashlet'
import { i18n } from '../i18n/index.js'
import { useFinanceData } from '../composables/useFinanceData.js'
import { useMoney } from '../composables/useMoney.js'
import { useActiveUser } from '../composables/useActiveUser.js'
import {
  accountTypeIcon,
  accountTypeLabelKey,
  childAccounts,
  primaryAccounts
} from '../helpers/accounts.js'
import { accountBalanceSeries } from '../helpers/balances.js'
import { formatDate, formatShortDate } from '../helpers/dates.js'
import {
  TRANSACTION_TYPES,
  filterTransactions,
  isTransfer
} from '../helpers/transactions.js'
import AccountDialog from '../components/AccountDialog.vue'
import EmptyState from '../components/EmptyState.vue'

const t = (...args) => i18n.global.t(...args)
const router = useRouter()
const { money, signedMoney } = useMoney()
const { confirm, alert } = useDialogs()
const { activeUser } = useActiveUser()
const { accountsStore, transactionsStore, usersStore, loadAll } = useFinanceData()

const expandedId = ref(null)

const orderedAccounts = computed(() => {
  const primaries = [...primaryAccounts(accountsStore.accounts)].sort((a, b) =>
    a.name.localeCompare(b.name)
  )
  const result = []
  for (const account of primaries) {
    result.push(account)
    result.push(
      ...childAccounts(accountsStore.accounts, account.id).sort((a, b) => a.name.localeCompare(b.name))
    )
  }
  return result
})

const expandedAccount = computed(
  () => accountsStore.accounts.find((account) => account.id === expandedId.value) || null
)

const movements = computed(() => {
  if (!expandedAccount.value) return []
  return filterTransactions(transactionsStore.sorted, {
    accountId: expandedAccount.value.id
  }).slice(0, 5)
})

const chartData = computed(() => {
  if (!expandedAccount.value) return []
  return accountBalanceSeries(accountsStore.balances, expandedAccount.value.id, { days: 30 }).map(
    (point) => ({ date: point.date, value: point.value })
  )
})

const chartConfig = computed(() => ({
  type: 'area',
  category: 'date',
  value: 'value',
  height: 200,
  curve: 'smooth',
  legend: false,
  xAxis: { format: (label) => formatShortDate(label, i18n.global.locale.value) },
  yAxis: { format: (value) => money(value) },
  valueFormat: (value) => money(value),
  valueLabel: t('accounts.balance')
}))

const dialogOpen = ref(false)
const editing = ref(null)

function displayBalance(account) {
  return account.parentId
    ? accountsStore.ownBalance(account.id)
    : accountsStore.familyBalance(account)
}

function parentName(account) {
  return accountsStore.accounts.find((entry) => entry.id === account.parentId)?.name || '—'
}

function amountClass(transaction) {
  if (transaction.type === TRANSACTION_TYPES.CREDIT) return 'fin-amount--credit'
  if (transaction.type === TRANSACTION_TYPES.DEBIT) return 'fin-amount--debit'
  return 'fin-amount--neutral'
}

/** A transfer shows the direction relative to the account on screen. */
function movementText(transaction) {
  if (isTransfer(transaction)) {
    return Number(transaction.destinationAccountId) === expandedAccount.value?.id
      ? signedMoney(transaction.amount)
      : signedMoney(-transaction.amount)
  }
  return signedMoney(transaction.type === TRANSACTION_TYPES.CREDIT ? transaction.amount : -transaction.amount)
}

function toggle(id) {
  expandedId.value = expandedId.value === id ? null : id
}

function openCreate() {
  editing.value = null
  dialogOpen.value = true
}

function openEdit(account) {
  editing.value = account
  dialogOpen.value = true
}

async function submit(payload) {
  const saved = editing.value
    ? await accountsStore.updateAccount(editing.value.id, payload)
    : await accountsStore.createAccount(payload)

  if (!saved) return
  dialogOpen.value = false
  if (!editing.value) expandedId.value = saved.id
}

async function removeAccount(account) {
  const accepted = await confirm(t('accounts.deleteConfirm', { name: account.name }), {
    title: t('accounts.deleteTitle'),
    confirmText: t('common.delete'),
    cancelText: t('common.cancel')
  })
  if (!accepted) return

  const removed = await accountsStore.removeAccount(account.id)
  if (!removed && accountsStore.error === 'account-in-use') {
    await alert(t('accounts.inUse'), { title: t('accounts.deleteTitle') })
    return
  }
  if (removed && expandedId.value === account.id) expandedId.value = null
}

function viewAll(account) {
  router.push({ path: '/transactions', query: { account: String(account.id) } })
}

onMounted(() => {
  loadAll()
})
</script>

<style scoped>
.accounts-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.account-card__header {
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

.account-card__titles {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  margin-right: auto;
}

.account-card__titles span {
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
}

.account-card__amounts {
  display: flex;
  flex-direction: column;
  align-items: end;
  gap: 2px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.account-card__amounts span {
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
}

.account-card__body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--md-outline-variant, var(--md-outline));
}

.account-card__section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.account-card__section-title {
  margin: 0;
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.account-movements {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.account-movements__item {
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--md-outline-variant, var(--md-outline));
}

.account-movements__date {
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
  white-space: nowrap;
}

.account-movements__description {
  min-width: 0;
  margin-right: auto;
  overflow-wrap: anywhere;
}

@media (max-width: 600px) {
  .account-card__header {
    flex-wrap: wrap;
  }

  .account-card__amounts {
    align-items: start;
  }
}
</style>
