# Finanzes — AI context

Personal finance PWA: users, accounts (including secondary and reserve accounts), transactions, daily balances and scheduled payments.
Location: `finanzes/`, base `/zn-apps/finanzes/`.

## Architecture

| Decision | Implementation |
|---|---|
| Router | `createRouter` + `createWebHistory(import.meta.env.BASE_URL)`; `/`, `/transactions`, `/accounts`, `/scheduled`, `/settings`; unknown paths and `index.html` redirect to `/` |
| Layout | `ZnMasterSlaveLayout` (docked nav on desktop, modal drawer on mobile) + `ZnScreen` headers; every `ZnScreen` subtitle carries the total balance |
| Page state | Pinia per app (`src/stores/`): `users`, `accounts` (also holds `balances`), `transactions`, `scheduled`. Never shared across apps |
| Persistence | Dexie database `finanzes`, five tables; settings holds only preferences, currency and `activeUserId` |
| Data UI | `ZnDataForm` dialogs, `ZnDataGrid` + `useDataGrid`, `ZnChart`, `ZnDashletCounter`, `ZnAlert`, `ZnCard`, `ZnSwiper` (summary carousels) |
| Page header | Every page sets `ZnScreen`'s `subtitle` to `useTotalBalanceLabel()` (`Total balance: …`) as the global state reference |
| Calculations | `src/workers/balance.worker.js` for daily balances and dashboard aggregation, with a synchronous fallback through `computeFinanceTask` |
| i18n | `src/i18n/index.js` composes one messages module per section (`messages/common.js`, `shell.js`, `users.js`, `home.js`, `transactions.js`, `accounts.js`, `scheduled.js`, `settings.js`), each with `en` + `es`; shallow merge per locale |
| Settings | `settings-core`, namespace `finanzes`: `i18n`, `theme`, `activeUserId`, `currency` (default `USD`), `currencyDisplay` (`code` | `symbol`), `exchangeRates` (`{ 'USD:ARS': rate }`, last rate per pair and direction) |
| Currency | `helpers/currencies.js` holds the supported codes; `useMoney()` exposes `money(value, currency?)`, `signedMoney`, `currencyFor(account)` and the app default. Symbols come from `CURRENCY_SYMBOLS` (`U$S`, `$`, `€`, `MX$`) because Intl falls back to the code for ARS/MXN; `currencyDisplay` picks `code` after or `symbol` before the amount. An account without `currency` inherits the default; totals stay in the default currency |
| Passwords | PBKDF2-SHA256 (210k iterations, 16-byte random salt) through Web Crypto in `helpers/passwords.js`; only the hash is stored. The profile gate only runs in production builds (`PASSWORD_GATE_ENABLED`): a dev server opened in the browser skips it so backups imported from the installed app can be used without their passwords |
| Backup | `db/backupRepository.js` exports/restores the five collections as one JSON file; restore replaces everything in one Dexie transaction |

## Routes

| Path | Name | View |
|---|---|---|
| `/` | `home` | `HomePage.vue` — dashlets, account balances, latest movements, this month's pending/paid payments; the header action opens the transaction form (`/transactions?create=1`) |
| `/transactions` | `transactions` | `TransactionsPage.vue` — dashlets, 30-day area chart, grid, create/debit/credit actions |
| `/accounts` | `accounts` | `AccountsPage.vue` — available/reserved totals, Home-style account summary, accordion of accounts with family balance, area chart and last movements |
| `/scheduled` | `scheduled` | `ScheduledPage.vue` — this month section plus upcoming series, expandable cards, payment history, bar chart, Pay |
| `/settings` | `settings` | `SettingsPage.vue` — users, locale, theme, currency, backup |

## Dexie schema (`src/db/database.js`)

```js
users: '++id, name, email'
accounts: '++id, name, type, ownerId, parentId, isReserve'
transactions: '++id, date, type, accountId, originAccountId, destinationAccountId, registeredBy'
balances: '++id, accountId, date, [accountId+date]'          // internal support collection
scheduledTransactions: '++id, dueDate, status, frequency, ownerId, accountId'
```

Evolve with `db.version(n).upgrade()`. `balances` is not a navigation section: it is the daily support collection used by dashlets, charts and account cards.

## DTOs

```ts
interface User {
  id: number
  name: string
  email: string
  avatar: string              // included SVG data URL, or a legacy Material icon name
  passwordHash?: string       // PBKDF2-SHA256 hex; absent → no password
  passwordSalt?: string       // 16-byte random salt, hex
  passwordIterations?: number
  passwordAlgorithm?: 'PBKDF2-SHA256'
  createdAt: string
}

interface Account {
  id: number
  name: string
  description: string
  bankEntity: string
  type: 'bank' | 'wallet' | 'virtualWallet'
  logo: string            // Material icon, defaults from the type
  parentId: number | null // secondary account of a main one
  isReserve: boolean      // counted apart from the available balance
  currency?: 'USD' | 'ARS' | 'EUR' | 'MXN' | null // null → app default
  ownerId: number
  createdAt: string
}

interface Transaction {
  id: number
  reference: string
  description: string
  amount: number          // always positive magnitude
  type: 'debit' | 'credit' | 'transfer'
  accountId?: number              // debit / credit
  originAccountId?: number        // transfer
  destinationAccountId?: number   // transfer
  exchangeRate?: number           // transfer: origin → destination, defaults to 1
  registeredBy: number            // active user id
  date: string                    // 'YYYY-MM-DD'
  createdAt: string
}

interface Balance { id: number, accountId: number, date: string, balance: number }

interface ScheduledPayment {
  id: number
  name: string
  approximateAmount: number
  frequency: 'weekly' | 'biweekly' | 'monthly' | 'bimonthly'
  dueDate: string
  status: 'pending' | 'paid'
  type: 'debit' | 'credit' | 'transfer'
  accountId: number | null
  destinationAccountId: number | null
  ownerId: number
  payments: { transactionId: number | null, amount: number, paidAt: string, dueDate: string }[]
  createdAt: string
}
```

## Domain rules

1. `amount` is positive; `transactionDeltas()` is the single source of direction: debit `−`, credit `+`, transfer `−` origin / `+` `amount × exchangeRate` destination. Income/expenses ignore transfers. `exchangeRate` defaults to 1 so same-currency transfers and old backups keep working. General balances never convert: `balanceTotalsByCurrency(accounts, ownBalance, defaultCurrency)` groups `total`, `available`, `reserve` and `count` per currency in use (default first) and feeds the Home/Accounts dashlets and the page-header label. Scheduled payments do not ask for an exchange rate: a cross-currency scheduled transfer creates its transaction at 1:1.
2. Every daily balance is recomputed chronologically per account (`buildDailyBalances`) after any transaction change, so later days and newly created dates stay consistent. The heavy pass runs in the worker; `balancesRepository.replaceForAccounts` replaces the affected accounts' rows in one Dexie transaction.
3. Old stored balances are never trusted: the transaction table is the source of truth. `accountBalanceSeries` fills the days without movements.
4. Reserves (`isReserve`) count in `totalBalance` but are excluded from `availableTotal`. A main account's `familyBalance` adds its secondary accounts; summing every account's own balance never double counts. A reserve account must have a parent account (`parentId`); when created as a reserve it inherits its `type` and `bankEntity` from the parent. Reserve/secondary accounts are shown as clickable `ZnDashletCounter` cards inside the parent's card (`accounts.viewTransactions` is the accessible label); clicking one pushes `/transactions?account=<id>`.
5. Ownership: new accounts/transactions/scheduled payments default to the active user and keep `registeredBy`/`ownerId`. The lists are not restricted by owner because accounts can be shared; the active user is a session choice, not a data filter.
6. Deleting an account is refused (`account-in-use`) while it has transactions or scheduled payments; otherwise its secondary accounts become main accounts (`parentId: null`). Deleting a user cascades to their accounts, transactions, balances and scheduled payments.
7. A scheduled payment is one row per series: paying creates the linked transaction, appends to `payments`, updates `approximateAmount`, leaves the occurrence `pending` and advances `dueDate` with `nextDueDate`. Overdue is derived (`pending && dueDate < today`), never stored. The month view is derived too (`monthScheduled`): `pending` = occurrences due in the current month, `paid` = entries with a `payments[].paidAt` in the month (or a stored `paid` status and a due date in it), `later` = everything else. Paid entries render with the `success` scheme; the stored `status` is not the source of truth for "paid this month".
8. Passwords are hashed with PBKDF2-SHA256 (`helpers/passwords.js`); the clear value never reaches IndexedDB and the dialog submits it for the repository to hash. `useActiveUser` verifies asynchronously and keeps the unlocked user in module memory, so a reload asks for the password again. The gate runs only in production builds; in dev (`PASSWORD_GATE_ENABLED === false`) imported profiles open without a password. It is a profile gate, not at-rest encryption: the UI and docs say so.
9. All users share the same accounts and transactions; the active user is not a data filter, only the author (`registeredBy`) and default owner.
10. A full backup is `{ app: 'finanzes', version, exportedAt, users, accounts, transactions, balances, scheduledTransactions }`. Restore validates the file (`helpers/backup.js`) and replaces every collection with original ids inside one transaction; the active user is cleared afterwards so the gate runs with the restored passwords.
11. Avatars: `user.avatar` holds either one of the six included SVG **data URLs** from `src/data/avatars.js` (`AVATAR_OPTIONS`: cat, fox, panda, frog, owl, robot) or a legacy Material icon name. `components/UserAvatar.vue` wraps `ZnAvatar` and picks image vs icon with `userAvatarSrc()` / `userAvatarIcon()`; use it in the nav, the gate, the settings list and the `TransactionGrid` **registeredBy** column (custom cell: 24px avatar + name; rows carry `registeredById` so the filter matches the id, not the label), the account card owner (`accounts.ownerInline` → "of {name}", 16px avatar on the same line as the account type) and the movement rows. Last movements (Home and each account card) and the settings user list are `ZnList` + `ZnListItem` (`condensed` + `divided`, so rows keep the previous compact height and separators); the middle line carries date · author. `ZnSelect` user options (`account-schema` owner, `TransactionGrid` filter) pass `avatar`/`icon` so the menu shows the same image. `UserDialog` shows a radio-style picker (`users.avatars.*` labels) and always writes the chosen value, so the field is no longer a free-text form field. **Upload image** reads a file from disk (`FileReader`), opens a second `ZnDialog` with `ZnImageCropper` (`@zn-apps/ui-media`, `shape="circle"`, `aspect=1`, `output-width=256`, `:show-actions="false"`, labels from `users.crop*`) and, on **Use this crop**, writes the returned PNG data URL into the same `avatar` slot; closing the user dialog also closes the crop dialog. The avatar stays a local data URL, so it keeps working offline and with backups.
12. Summary dashlets are grouped in `ZnSwiper` (`per-view: 2`, arrows outside the content with the library's default margin, line indicators): Home has one common summary and Accounts one common summary plus one per account card. **The first slide is always the balance** (total on the common summary, own balance on an account), then available, reserves, income, expenses and account count, one set per currency in use. `swiperLabels` translates the built-in `previous`/`next`/`slide` labels.

## Worker protocol

`src/workers/balance.worker.js` receives `{ id, type, payload }` and answers `{ id, result }` / `{ id, error }`:

- `recalculate` → `{ balances: [{ accountId, date, balance }] }`
- `summary` → `{ income, expenses, net, total, balanceByAccount, series }`

`src/workers/balanceClient.js` uses a module worker (`new Worker(new URL(...), { type: 'module' })`) and falls back to `computeFinanceTask` when `Worker` is missing, the mode is `test`, or the worker fails. Both paths share `src/helpers/workerTasks.js`.

## Empty states

`components/EmptyState.vue` is the app convention for an empty section: icon, title, description and a filled button that creates what is missing (or navigates to the section that can). Home (accounts/upcoming), Transactions, Accounts and Scheduled use it instead of a bare text line.

While there are no accounts, account selects in the transaction, scheduled and payment schemas are `disabled` with `accounts.noneHint` as `description`; the dialogs also show a warning `ZnAlert`, and `TransactionGrid` hides its account filter. The CTA then points to Accounts.

## Parameter pattern (`TransactionGrid`, `TransactionDialog`)

- `lockedAccountId` / `lockedType`: applies the context, hides the filter **and** the redundant column, and disables the form field.
- `initialAccountId`: visible account filter, preselected (Accounts → "View all" sends `/transactions?account=<id>`).
- `create=1` query: Home's **New transaction** button and the empty states send `/transactions?create=1`; the page opens the create dialog once and strips the flag with `router.replace` so going back does not reopen it.
- Single-account context (`lockedAccountId` or an account selected in the filter) appends a read-only **Balance** column showing the account balance after each movement, computed by `transactionBalances()` from every transaction of that account (chronological by date and id), not from the filtered/paginated rows.
- Same component everywhere: Home, Transactions and an account's last movements.

## Files

| File | Role |
|---|---|
| `src/i18n/index.js` + `src/i18n/messages/*.js` | settings, locale resolution (`currency`, `currencyDisplay`, `exchangeRates`), per-section messages |
| `src/db/database.js` + `*Repository.js` | Dexie schema and thin per-collection persistence; `backupRepository.js` for the full snapshot |
| `src/helpers/{money,currencies,dates,accounts,transactions,balances,scheduled,users,passwords,workerTasks,backup,download}.js` | pure domain model, hashing, currency formatting, backup validation and worker tasks |
| `src/workers/{balance.worker,balanceClient}.js` | background recalculation and aggregation |
| `src/stores/{users,accounts,transactions,scheduled}.js` | Pinia state; transactions store refreshes balances after every mutation |
| `src/composables/{useActiveUser,useFinanceData,useMoney,useTotalBalanceLabel,useAppLocale,useAppTheme}.js` | session, loading, formatting (`money(value, currency?)`, display mode), header balance and preferences |
| `src/components/{TransactionGrid,TransactionDialog,AccountDialog,ScheduledDialog,PaymentDialog,UserDialog,UserGate,EmptyState,UserAvatar}.vue` | reusable UI; `UserDialog` composes `ZnImageCropper` from `ui-media` for uploaded avatars |
| `src/data/avatars.js` | six included SVG avatars (`AVATAR_OPTIONS`) plus `isAvatarImage` / `userAvatarSrc` / `userAvatarIcon` |
| `src/data/*-schema.js` | `ZnDataForm` schemas for the dialogs |

## Icons

Static names are scanned by `npm run scan:icons`; dynamic names (account type logos, dashlet icons, expansions) live in `icon-profile.json` `manual`. After changing icon usage run `cd finanzes && npm run scan:icons && npm run generate:icons` and commit the profile + `public/icons/`.

App icon: coins plus a rising arrow (savings), purple `#6750A4` background. Sources are `public/pwa-icon.svg` and `public/favicon.svg`; regenerate the 192/512 PNGs with `rsvg-convert -w 192 -h 192 public/pwa-icon.svg -o public/pwa-icon-192.png` (same for 512) when the mark changes.

## Tests

`src/__tests__/`: `money`, `balances`, `transactions`, `scheduled`, `worker-tasks`, `router`, `backup`, `passwords`, `no-accounts`, `TransactionGrid`, `UserDialog` and page tests (`HomePage`, `AccountsPage`, `ScheduledPage`, `SettingsPage`) with mocked stores/composables. Run `npm run test:finanzes`. Dexie repositories need IndexedDB and are exercised through the pure helpers; add `fake-indexeddb` if a repository test becomes necessary.

Verification: `npm run test:finanzes`, `npm run build:finanzes`, `node scripts/validate-pwa.mjs` over a `dist` that contains `finanzes/`.
