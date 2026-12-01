# Finanzes

Local-first PWA for personal finances: several profiles, bank accounts, wallets and virtual wallets, movements, daily balances and scheduled payments. Everything is stored on the device with IndexedDB (Dexie); there is no server and no account sync.

## What it does

- **Users**: create one or more profiles. The active user owns new accounts and is recorded as the author of every transaction; all profiles share the same accounts and transactions. A user may set a local password: it is stored as a PBKDF2-SHA256 hash (never in clear text) and is asked again every time the app opens. It locks the profile, not the data on disk.
- **Accounts**: bank accounts, wallets and virtual wallets, with an optional main account that groups secondary ones and a **reserve** flag for money kept apart. Each account shows its own balance; a main account also shows the balance including its secondary accounts.
- **Transactions**: debits, credits and transfers. Transfers move money between two accounts and do not count as income or expenses.
- **Daily balances**: a background Web Worker recomputes the balance per account and per day after every change, propagating the movement to later dates without blocking the interface.
- **Scheduled payments**: recurring commitments (weekly, biweekly, monthly or bimonthly) with an approximate amount and a due date. Paying one creates the transaction, records the payment, updates the approximate amount and schedules the next occurrence.

## Sections

### Home

Two tabs group the dashlets: **Transactions** (income and expenses of the month, total balance) and **Accounts** (available balance, reserved money, number of accounts). Below them, **Upcoming payments** lists every pending scheduled payment, soonest first, with an alert that highlights overdue ones. Selecting a payment opens the scheduled section.

When a section has nothing to show, it displays an icon, an explanation and a button to create what is missing (the first account, a transaction or a scheduled payment); if creating it needs an account, that button goes to Accounts.

### Transactions

Three dashlets (total income, total expenses and current balance), an area chart with the balance of the last 30 days and the transaction list. The list can be filtered by text, account, type and date range, sorted by date, description, account, type or amount, and paginated. Every row offers edit and delete. The header creates a full transaction or opens a shortcut for a debit or a credit with the type already fixed.

### Accounts

The three totals (available, reserved and total balance) are followed by one card per account. If there are no accounts, a single empty state offers to create the first one. While there are no accounts, the account selectors of the transaction, scheduled-payment and payment forms appear disabled with a notice explaining that an account is needed. Only one card is expanded at a time; it shows the own balance, the family balance for main accounts, a 30-day area chart and the last movements, with **View all** to open Transactions filtered by that account and the edit/delete actions. An account with movements cannot be deleted.

### Scheduled payments

One expandable card per scheduled payment: name, frequency, next due date, amount and an overdue/due-today badge. The expanded card shows the detail, the last payments, a bar chart of payment variation and the **Pay** action. Registering a payment asks for the amount and date, creates the transaction and advances the due date according to the frequency.

### Settings

Users (create, edit, delete, switch the active profile, set or change a password), language (`en`/`es` or the system language), theme (system, light, dark), the currency used to format every amount and the **backup** section.

## Data and privacy

All data lives in the browser's IndexedDB and never leaves the device. Clearing site data removes it.

**Backup**: *Export backup* downloads one JSON file with every user, account, transaction and scheduled payment (passwords travel only as their hash). *Restore backup* asks for confirmation and then replaces all the local data with the file, keeping the original relations; the app asks for the user password again afterwards. Restoring is not a merge: current local data is replaced.

Passwords are hashed, but the rest of the data is not encrypted at rest: anyone with access to the browser profile can read it.

## Install

Open `/zn-apps/finanzes/` and use the browser's install action (or the in-app prompt). The PWA works offline; icon sprites and the app shell are cached.
