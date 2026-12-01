import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { scheduledRepository } from '../db/scheduledRepository.js'
import { normalizePayment, nextDueDate } from '../helpers/scheduled.js'
import { toAmount } from '../helpers/money.js'
import { todayISO } from '../helpers/dates.js'
import { useTransactionsStore } from './transactions.js'

export const useScheduledStore = defineStore('scheduled', () => {
  const scheduled = ref([])
  const loaded = ref(false)
  const loading = ref(false)
  const saving = ref(false)
  const error = ref(null)

  const sorted = computed(() =>
    [...scheduled.value].sort(
      (a, b) => String(a.dueDate).localeCompare(String(b.dueDate)) || Number(a.id || 0) - Number(b.id || 0)
    )
  )
  const isEmpty = computed(() => loaded.value && scheduled.value.length === 0)

  async function load({ force = false } = {}) {
    if (loading.value || (loaded.value && !force)) return
    loading.value = true
    error.value = null
    try {
      scheduled.value = await scheduledRepository.list()
      loaded.value = true
    } catch {
      error.value = 'loadError'
    } finally {
      loading.value = false
    }
  }

  async function createScheduled(payload) {
    saving.value = true
    error.value = null
    try {
      const entry = await scheduledRepository.create(payload)
      scheduled.value = [...scheduled.value, entry]
      return entry
    } catch {
      error.value = 'saveError'
      return null
    } finally {
      saving.value = false
    }
  }

  async function updateScheduled(id, payload) {
    saving.value = true
    error.value = null
    try {
      const entry = await scheduledRepository.update(id, payload)
      scheduled.value = scheduled.value.map((current) => (current.id === entry.id ? entry : current))
      return entry
    } catch {
      error.value = 'saveError'
      return null
    } finally {
      saving.value = false
    }
  }

  async function removeScheduled(id) {
    saving.value = true
    error.value = null
    try {
      await scheduledRepository.remove(id)
      scheduled.value = scheduled.value.filter((entry) => entry.id !== Number(id))
      return true
    } catch {
      error.value = 'deleteError'
      return false
    } finally {
      saving.value = false
    }
  }

  /**
   * Registers a payment: creates the linked transaction, updates the
   * approximate amount, records the payment and schedules the next due date
   * in `pending` state.
   */
  async function payScheduled(entry, payment = {}) {
    if (!entry) return null
    const transactionsStore = useTransactionsStore()
    const amount = toAmount(payment.amount ?? entry.approximateAmount)
    const paidAt = payment.date || todayISO()

    const transaction = await transactionsStore.createTransaction({
      type: entry.type,
      amount,
      date: paidAt,
      description: entry.name,
      reference: `scheduled-${entry.id}`,
      accountId: payment.accountId ?? entry.accountId,
      originAccountId: entry.type === 'transfer' ? (payment.accountId ?? entry.accountId) : null,
      destinationAccountId: entry.destinationAccountId,
      registeredBy: entry.ownerId
    })

    if (!transaction) return null

    const payments = [
      ...(entry.payments || []),
      normalizePayment({
        transactionId: transaction.id,
        amount,
        paidAt,
        dueDate: entry.dueDate
      })
    ]

    return updateScheduled(entry.id, {
      ...entry,
      approximateAmount: amount,
      payments,
      status: 'pending',
      dueDate: nextDueDate(entry.dueDate, entry.frequency)
    })
  }

  return {
    scheduled,
    sorted,
    loaded,
    loading,
    saving,
    error,
    isEmpty,
    load,
    createScheduled,
    updateScheduled,
    removeScheduled,
    payScheduled
  }
})
