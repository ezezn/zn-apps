import { computed } from 'vue'
import { i18n } from '../i18n/index.js'

import { useFinanceData } from './useFinanceData.js'
import { useMoney } from './useMoney.js'
import { balanceTotalsByCurrency } from '../helpers/balances.js'

/**
 * Total balance text for page headers. One amount per currency in use, so the
 * header never adds balances of different currencies together.
 */
export function useTotalBalanceLabel() {
  const { accountsStore } = useFinanceData()
  const { money, defaultCurrency } = useMoney()

  const totals = computed(() =>
    balanceTotalsByCurrency(
      accountsStore.accounts,
      (accountId) => accountsStore.ownBalance(accountId),
      defaultCurrency.value
    )
  )

  return computed(() => {
    const label = i18n.global.t('common.totalBalance')
    const amounts = totals.value.map((group) => money(group.total, group.currency))
    return `${label}: ${amounts.join(' · ')}`
  })
}
