import { useUsersStore } from '../stores/users.js'
import { useAccountsStore } from '../stores/accounts.js'
import { useTransactionsStore } from '../stores/transactions.js'
import { useScheduledStore } from '../stores/scheduled.js'

/**
 * Loads users and accounts first, then transactions (which refreshes the
 * daily balances) and scheduled payments.
 */
export function useFinanceData() {
  const usersStore = useUsersStore()
  const accountsStore = useAccountsStore()
  const transactionsStore = useTransactionsStore()
  const scheduledStore = useScheduledStore()

  async function loadAll({ force = false } = {}) {
    await Promise.all([usersStore.load({ force }), accountsStore.load({ force })])
    await transactionsStore.load({ force })
    await scheduledStore.load({ force })
  }

  return { usersStore, accountsStore, transactionsStore, scheduledStore, loadAll }
}
