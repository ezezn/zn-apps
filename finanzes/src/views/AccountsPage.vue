<template>
  <ZnScreen :title="t('accounts.title')" :subtitle="totalBalanceLabel">
    <template #actions>
      <ZnButton variant="filled" @click="openCreate">
        <template #icon>
          <ZnIcon name="add" :size="18" />
        </template>
        {{ t('accounts.add') }}
      </ZnButton>
    </template>

    <div class="fin-page">
      <!-- Common summary in a swiper: each currency starts with its balance. -->
      <ZnSwiper
        :per-view="2"
        indicator-variant="lines"
        :aria-label="t('accounts.summaryTitle')"
        :labels="swiperLabels"
      >
        <ZnDashletCounter
          v-for="dashlet in summaryDashlets"
          :key="dashlet.key"
          :value="dashlet.value"
          :label="dashlet.label"
          :icon="dashlet.icon"
          :variant="dashlet.variant"
          filled
        />
      </ZnSwiper>

      <ZnSection
        v-if="!accountsStore.isEmpty"
        :title="t('accounts.summaryTitle')"
        :columns="1"
      >
        <ZnSwiper
          :per-view="2"
            indicator-variant="lines"
          :aria-label="t('accounts.summaryTitle')"
          :labels="swiperLabels"
        >
          <ZnDashletCounter
            v-for="entry in summaryDashletsByAccount"
            :key="entry.id"
            :value="money(entry.balance, entry.currency)"
            :label="entry.name"
            :subtitle="entry.subtitle"
            :icon="accountTypeIcon(entry.type)"
            :variant="entry.isReserve ? 'warning' : 'primary'"
            filled
          />
        </ZnSwiper>
      </ZnSection>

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
              <span class="account-card__meta">
                {{ t(accountTypeLabelKey(account.type)) }}
                <template v-if="account.parentId">
                  · {{ t('accounts.childOf', { name: parentName(account) }) }}
                </template>
                <template v-if="ownerOf(account)">
                  · <UserAvatar :user="ownerOf(account)" :size="16" class="account-card__owner" />
                  {{ t('accounts.ownerInline', { name: ownerName(account) }) }}
                </template>
              </span>
            </span>

            <ZnChip v-if="account.isReserve" :label="t('accounts.reserve')" size="small" />

            <span class="account-card__amounts">
              <strong>{{ money(displayBalance(account), currencyFor(account)) }}</strong>
              <span>
                {{ account.parentId ? t('accounts.ownBalance') : t('accounts.familyBalance') }}
              </span>
            </span>

            <ZnIcon :name="expandedId === account.id ? 'expand_less' : 'expand_more'" :size="22" />
          </button>

          <div v-if="expandedId === account.id" class="account-card__body">
            <!-- One swiper per account, with its own balance as the first slide. -->
            <ZnSwiper
              :per-view="2"
                    indicator-variant="lines"
              :aria-label="account.name"
              :labels="swiperLabels"
            >
              <ZnDashletCounter
                :value="money(accountsStore.ownBalance(account.id), currencyFor(account))"
                :label="t('accounts.ownBalance')"
                icon="account_balance_wallet"
                variant="primary"
                filled
              />
              <ZnDashletCounter
                v-if="!account.parentId"
                :value="money(accountsStore.familyBalance(account), currencyFor(account))"
                :label="t('accounts.familyBalance')"
                icon="savings"
                variant="neutral"
                filled
              />
            </ZnSwiper>

            <!-- Reserve/sub accounts as dashlets: click opens their transactions. -->
            <section v-if="!account.parentId && subAccountsOf(account).length" class="account-card__section">
              <h3 class="account-card__section-title">{{ t('accounts.subAccounts') }}</h3>
              <div class="account-card__subdashlets">
                <div
                  v-for="subAccount in subAccountsOf(account)"
                  :key="subAccount.id"
                  class="account-subdashlet"
                  role="button"
                  tabindex="0"
                  :aria-label="t('accounts.viewTransactions', { name: subAccount.name })"
                  :title="t('accounts.viewTransactions', { name: subAccount.name })"
                  @click="viewAll(subAccount)"
                  @keydown.enter="viewAll(subAccount)"
                  @keydown.space.prevent="viewAll(subAccount)"
                >
                  <ZnDashletCounter
                    :value="money(accountsStore.ownBalance(subAccount.id), currencyFor(subAccount))"
                    :label="subAccount.name"
                    :subtitle="subAccountSubtitle(subAccount)"
                    :icon="subAccount.logo || accountTypeIcon(subAccount.type)"
                    :variant="subAccount.isReserve ? 'warning' : 'primary'"
                    filled
                  />
                </div>
              </div>
            </section>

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
              <ZnList
                v-else
                class="account-movements"
                condensed
                divided
                :aria-label="t('accounts.lastMovements')"
              >
                <ZnListItem
                  v-for="movement in movements"
                  :key="movement.id"
                  :label="movement.description"
                  :supporting-text="movementMeta(movement)"
                >
                  <template #leading>
                    <UserAvatar :user="userOf(movement.registeredBy)" :size="32" />
                  </template>
                  <template #trailing>
                    <span :class="['fin-amount', amountClass(movement)]">
                      {{ movementText(movement) }}
                    </span>
                  </template>
                </ZnListItem>
              </ZnList>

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
  ZnList,
  ZnListItem,
  ZnScreen,
  ZnSection,
  useDialogs
} from '@zn-apps/ui-core'
import { ZnChart } from '@zn-apps/ui-data-charts'
import { ZnDashletCounter } from '@zn-apps/ui-data-dashlet'
import { ZnSwiper } from '@zn-apps/ui-swiper'
import { i18n } from '../i18n/index.js'
import { useFinanceData } from '../composables/useFinanceData.js'
import { useMoney } from '../composables/useMoney.js'
import { useTotalBalanceLabel } from '../composables/useTotalBalanceLabel.js'
import { useActiveUser } from '../composables/useActiveUser.js'
import {
  accountSummaryEntries,
  accountTypeIcon,
  accountTypeLabelKey,
  childAccounts,
  primaryAccounts
} from '../helpers/accounts.js'
import { accountBalanceSeries, balanceTotalsByCurrency } from '../helpers/balances.js'
import { formatDate, formatShortDate } from '../helpers/dates.js'
import {
  TRANSACTION_TYPES,
  filterTransactions,
  isTransfer,
  transferDestinationAmount
} from '../helpers/transactions.js'
import AccountDialog from '../components/AccountDialog.vue'
import EmptyState from '../components/EmptyState.vue'
import UserAvatar from '../components/UserAvatar.vue'

const t = (...args) => i18n.global.t(...args)
const router = useRouter()
const { money, signedMoney, currencyFor, defaultCurrency } = useMoney()
const { confirm, alert } = useDialogs()
const { activeUser } = useActiveUser()
const { accountsStore, transactionsStore, usersStore, loadAll } = useFinanceData()
const totalBalanceLabel = useTotalBalanceLabel()

const expandedId = ref(null)

const currencyTotals = computed(() =>
  balanceTotalsByCurrency(
    accountsStore.accounts,
    (accountId) => accountsStore.ownBalance(accountId),
    defaultCurrency.value
  )
)

function groupLabel(key, group) {
  const label = t(key)
  return group.currency === defaultCurrency.value ? label : `${label} (${group.currency})`
}

const swiperLabels = computed(() => ({
  previous: t('common.previousSlide'),
  next: t('common.nextSlide'),
  slide: t('common.goToSlide')
}))

/** Common summary dashlets: the total balance comes first in every currency. */
const summaryDashlets = computed(() =>
  currencyTotals.value.flatMap((group) => [
    {
      key: `${group.currency}-balance`,
      value: money(group.total, group.currency),
      label: groupLabel('accounts.total', group),
      icon: 'account_balance_wallet',
      variant: 'primary'
    },
    {
      key: `${group.currency}-available`,
      value: money(group.available, group.currency),
      label: groupLabel('accounts.available', group),
      icon: 'savings',
      variant: 'primary'
    },
    {
      key: `${group.currency}-reserve`,
      value: money(group.reserve, group.currency),
      label: groupLabel('accounts.reserves', group),
      icon: 'account_balance',
      variant: 'warning'
    }
  ])
)

/** Home-style summary: one dashlet per account, own balance (no double counting). */
const summaryDashletsByAccount = computed(() =>
  accountSummaryEntries(accountsStore.accounts).map(({ account, parent }) => ({
    id: account.id,
    name: account.name,
    type: account.type,
    balance: accountsStore.ownBalance(account.id),
    currency: account.currency,
    isReserve: account.isReserve,
    subtitle: account.isReserve
      ? t('accounts.reserveOf', { name: (parent || account).name })
      : parent
        ? t('accounts.childOf', { name: parent.name })
        : t(accountTypeLabelKey(account.type))
  }))
)

const orderedAccounts = computed(() => {
  return [...primaryAccounts(accountsStore.accounts)].sort((a, b) => a.name.localeCompare(b.name))
})

function subAccountsOf(account) {
  if (!account) return []
  return childAccounts(accountsStore.accounts, account.id).sort((a, b) => a.name.localeCompare(b.name))
}

const expandedAccount = computed(
  () => accountsStore.accounts.find((account) => account.id === expandedId.value) || null
)

const movements = computed(() => {
  if (!expandedAccount.value) return []
  return filterTransactions(transactionsStore.sorted, {
    accountId: expandedAccount.value.id
  }).slice(0, 5)
})

const accountCurrency = computed(() => currencyFor(expandedAccount.value))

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
  yAxis: { format: (value) => money(value, accountCurrency.value) },
  valueFormat: (value) => money(value, accountCurrency.value),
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

/** Owner of the account: the user shown with their avatar in the card. */
function ownerOf(account) {
  return usersStore.users.find((user) => user.id === Number(account?.ownerId)) || null
}

function ownerName(account) {
  return ownerOf(account)?.name || '—'
}

function userOf(userId) {
  return usersStore.users.find((user) => user.id === Number(userId)) || null
}

/** Supporting line of a movement: date plus the user who registered it. */
function movementMeta(transaction) {
  const date = formatDate(transaction.date, i18n.global.locale.value)
  const author = userOf(transaction.registeredBy)?.name
  return author ? `${date} · ${author}` : date
}

function amountClass(transaction) {
  if (transaction.type === TRANSACTION_TYPES.CREDIT) return 'fin-amount--credit'
  if (transaction.type === TRANSACTION_TYPES.DEBIT) return 'fin-amount--debit'
  return 'fin-amount--neutral'
}

/** A transfer shows the direction relative to the account on screen. */
function movementText(transaction) {
  const currency = accountCurrency.value
  if (isTransfer(transaction)) {
    // The account's own side of a transfer: destination gets the converted amount.
    return Number(transaction.destinationAccountId) === expandedAccount.value?.id
      ? signedMoney(transferDestinationAmount(transaction), currency)
      : signedMoney(-transaction.amount, currency)
  }
  return signedMoney(
    transaction.type === TRANSACTION_TYPES.CREDIT ? transaction.amount : -transaction.amount,
    currency
  )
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

function subAccountSubtitle(subAccount) {
  const kind = subAccount.isReserve
    ? t('accounts.reserve')
    : t(accountTypeLabelKey(subAccount.type))
  return subAccount.bankEntity ? `${kind} · ${subAccount.bankEntity}` : kind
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

/* Owner inline with the account type: the name always travels with the avatar. */
.account-card__owner {
  margin: 0 2px;
  vertical-align: text-bottom;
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

.account-card__subdashlets {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
}

.account-subdashlet {
  border-radius: 16px;
  cursor: pointer;
}

.account-subdashlet:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: 2px;
}

.account-card__section-title {
  margin: 0;
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

/* Movements list: ZnList/ZnListItem pattern; the row shows who registered it. */
.account-movements {
  margin: 0 -16px;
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
