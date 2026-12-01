import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { accountsRepository } from '../db/accountsRepository.js'
import { balancesRepository } from '../db/balancesRepository.js'
import { roundMoney } from '../helpers/money.js'
import { childAccounts } from '../helpers/accounts.js'
import { latestBalances } from '../helpers/balances.js'
import { transactionAccountIds } from '../helpers/transactions.js'
import { runBalanceTask } from '../workers/balanceClient.js'

export const useAccountsStore = defineStore('accounts', () => {
  const accounts = ref([])
  const balances = ref([])
  const loaded = ref(false)
  const loading = ref(false)
  const saving = ref(false)
  /** i18n key suffix or repository reason (`account-in-use`). */
  const error = ref(null)

  const latestByAccount = computed(() => latestBalances(balances.value))
  const totalBalance = computed(() =>
    roundMoney(accounts.value.reduce((sum, account) => sum + ownBalance(account.id), 0))
  )
  const reserveTotal = computed(() =>
    roundMoney(
      accounts.value
        .filter((account) => account.isReserve)
        .reduce((sum, account) => sum + ownBalance(account.id), 0)
    )
  )
  const availableTotal = computed(() => roundMoney(totalBalance.value - reserveTotal.value))
  const isEmpty = computed(() => loaded.value && accounts.value.length === 0)

  function ownBalance(accountId) {
    return latestByAccount.value.get(Number(accountId))?.balance || 0
  }

  /** Main account balance including its secondary accounts. */
  function familyBalance(account) {
    if (!account) return 0
    const children = childAccounts(accounts.value, account.id)
    return roundMoney(
      ownBalance(account.id) + children.reduce((sum, child) => sum + ownBalance(child.id), 0)
    )
  }

  async function load({ force = false } = {}) {
    if (loading.value || (loaded.value && !force)) return
    loading.value = true
    error.value = null
    try {
      ;[accounts.value, balances.value] = await Promise.all([
        accountsRepository.list(),
        balancesRepository.list()
      ])
      loaded.value = true
    } catch {
      error.value = 'loadError'
    } finally {
      loading.value = false
    }
  }

  async function createAccount(payload) {
    saving.value = true
    error.value = null
    try {
      const account = await accountsRepository.create(payload)
      accounts.value = [...accounts.value, account]
      return account
    } catch {
      error.value = 'saveError'
      return null
    } finally {
      saving.value = false
    }
  }

  async function updateAccount(id, payload) {
    saving.value = true
    error.value = null
    try {
      const account = await accountsRepository.update(id, payload)
      accounts.value = accounts.value.map((entry) => (entry.id === account.id ? account : entry))
      return account
    } catch {
      error.value = 'saveError'
      return null
    } finally {
      saving.value = false
    }
  }

  async function removeAccount(id) {
    saving.value = true
    error.value = null
    try {
      await accountsRepository.remove(id)
      accounts.value = accounts.value.filter((entry) => entry.id !== Number(id))
      balances.value = balances.value.filter((entry) => entry.accountId !== Number(id))
      return true
    } catch (cause) {
      error.value = cause?.message === 'account-in-use' ? 'account-in-use' : 'deleteError'
      return false
    } finally {
      saving.value = false
    }
  }

  /**
   * Recomputes every daily balance in the worker and replaces the rows of the
   * affected accounts in one transaction.
   */
  async function refreshBalances(transactions = []) {
    const ids = new Set(accounts.value.map((account) => Number(account.id)))
    for (const transaction of transactions) {
      for (const accountId of transactionAccountIds(transaction)) ids.add(accountId)
    }
    const accountIds = [...ids].filter(Number.isFinite)
    if (accountIds.length === 0) {
      balances.value = []
      return
    }

    const result = await runBalanceTask('recalculate', { transactions, accountIds })
    await balancesRepository.replaceForAccounts(accountIds, result?.balances || [])
    balances.value = await balancesRepository.list()
  }

  return {
    accounts,
    balances,
    loaded,
    loading,
    saving,
    error,
    isEmpty,
    totalBalance,
    reserveTotal,
    availableTotal,
    ownBalance,
    familyBalance,
    load,
    createAccount,
    updateAccount,
    removeAccount,
    refreshBalances
  }
})
