export const ACCOUNT_TYPES = {
  BANK: 'bank',
  WALLET: 'wallet',
  VIRTUAL_WALLET: 'virtualWallet'
}

export const ACCOUNT_TYPE_VALUES = Object.values(ACCOUNT_TYPES)

/** One Material icon per account type; `logo` overrides it per account. */
export const ACCOUNT_TYPE_ICONS = {
  [ACCOUNT_TYPES.BANK]: 'account_balance',
  [ACCOUNT_TYPES.WALLET]: 'account_balance_wallet',
  [ACCOUNT_TYPES.VIRTUAL_WALLET]: 'wallet'
}

const TYPE_LABEL_KEYS = {
  [ACCOUNT_TYPES.BANK]: 'accounts.typeBank',
  [ACCOUNT_TYPES.WALLET]: 'accounts.typeWallet',
  [ACCOUNT_TYPES.VIRTUAL_WALLET]: 'accounts.typeVirtual'
}

export function accountTypeIcon(type) {
  return ACCOUNT_TYPE_ICONS[type] || ACCOUNT_TYPE_ICONS[ACCOUNT_TYPES.BANK]
}

export function accountTypeLabelKey(type) {
  return TYPE_LABEL_KEYS[type] || TYPE_LABEL_KEYS[ACCOUNT_TYPES.BANK]
}

function toId(value) {
  if (value === null || value === undefined || value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function normalizeAccount(input = {}) {
  const type = ACCOUNT_TYPE_VALUES.includes(input.type) ? input.type : ACCOUNT_TYPES.BANK
  return {
    name: String(input.name ?? '').trim(),
    description: String(input.description ?? '').trim(),
    bankEntity: String(input.bankEntity ?? '').trim(),
    type,
    logo: String(input.logo ?? '').trim() || accountTypeIcon(type),
    parentId: toId(input.parentId),
    isReserve: Boolean(input.isReserve),
    ownerId: toId(input.ownerId),
    createdAt: input.createdAt || new Date().toISOString()
  }
}

export function createAccountDraft({ ownerId = null } = {}) {
  return {
    name: '',
    description: '',
    bankEntity: '',
    type: ACCOUNT_TYPES.BANK,
    logo: '',
    parentId: null,
    isReserve: false,
    ownerId: toId(ownerId)
  }
}

/** Returns an object of invalid fields; an empty object means valid. */
export function validateAccount(account = {}) {
  const errors = {}
  if (!String(account.name ?? '').trim()) errors.name = true
  if (!ACCOUNT_TYPE_VALUES.includes(account.type)) errors.type = true
  return errors
}

export function hasErrors(errors) {
  return Object.keys(errors || {}).length > 0
}

export function accountOptions(accounts = []) {
  return accounts.map((account) => ({ value: account.id, label: account.name }))
}

/** Main accounts are those without a parent. */
export function primaryAccounts(accounts = []) {
  return accounts.filter((account) => account.parentId === null || account.parentId === undefined)
}

export function childAccounts(accounts = [], parentId) {
  const id = toId(parentId)
  if (id === null) return []
  return accounts.filter((account) => Number(account.parentId) === id)
}

/** The account plus its secondary accounts. */
export function accountFamily(accounts = [], account) {
  if (!account) return []
  return [account, ...childAccounts(accounts, account.id)]
}

export function isSecondary(account) {
  return account?.parentId !== null && account?.parentId !== undefined
}
