import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { transactionsRepository } from '../db/transactionsRepository.js'
import { sortTransactionsDesc } from '../helpers/transactions.js'
import { useAccountsStore } from './accounts.js'

export const useTransactionsStore = defineStore('transactions', () => {
  const transactions = ref([])
  const loaded = ref(false)
  const loading = ref(false)
  const saving = ref(false)
  const error = ref(null)

  const sorted = computed(() => sortTransactionsDesc(transactions.value))
  const isEmpty = computed(() => loaded.value && transactions.value.length === 0)

  async function syncBalances() {
    const accountsStore = useAccountsStore()
    await accountsStore.refreshBalances(transactions.value)
  }

  async function load({ force = false } = {}) {
    if (loading.value || (loaded.value && !force)) return
    loading.value = true
    error.value = null
    try {
      transactions.value = await transactionsRepository.list()
      loaded.value = true
      await syncBalances()
    } catch {
      error.value = 'loadError'
    } finally {
      loading.value = false
    }
  }

  async function createTransaction(payload) {
    saving.value = true
    error.value = null
    try {
      const transaction = await transactionsRepository.create(payload)
      transactions.value = [...transactions.value, transaction]
      await syncBalances()
      return transaction
    } catch {
      error.value = 'saveError'
      return null
    } finally {
      saving.value = false
    }
  }

  async function updateTransaction(id, payload) {
    saving.value = true
    error.value = null
    try {
      const transaction = await transactionsRepository.update(id, payload)
      transactions.value = transactions.value.map((entry) =>
        entry.id === transaction.id ? transaction : entry
      )
      await syncBalances()
      return transaction
    } catch {
      error.value = 'saveError'
      return null
    } finally {
      saving.value = false
    }
  }

  async function removeTransaction(id) {
    saving.value = true
    error.value = null
    try {
      await transactionsRepository.remove(id)
      transactions.value = transactions.value.filter((entry) => entry.id !== Number(id))
      await syncBalances()
      return true
    } catch {
      error.value = 'deleteError'
      return false
    } finally {
      saving.value = false
    }
  }

  return {
    transactions,
    sorted,
    loaded,
    loading,
    saving,
    error,
    isEmpty,
    load,
    createTransaction,
    updateTransaction,
    removeTransaction
  }
})
