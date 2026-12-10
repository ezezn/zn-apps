# Finanzes

Local-first PWA for personal finances: several profiles, bank accounts, wallets and virtual wallets, movements, daily balances and scheduled payments. Everything is stored on the device with IndexedDB (Dexie); there is no server and no account sync.

## What it does

- **Users**: create one or more profiles. Each profile picks an avatar from six included illustrations (cat, fox, panda, frog, owl, robot) or uploads a photo from the device and crops it with a circular frame before saving it, shown next to the name in the side menu, the profile chooser and the settings list. The active user owns new accounts and is recorded as the author of every transaction; all profiles share the same accounts and transactions. A user may set a local password: it is stored as a PBKDF2-SHA256 hash (never in clear text) and is asked again every time the app opens. It locks the profile, not the data on disk. In a development build the gate is disabled, so a backup imported from the installed app can be used without its passwords.
- **Accounts**: bank accounts, wallets and virtual wallets, with an optional main account that groups secondary ones and a **reserve** flag for money kept apart. Each account may set its own **currency**; without one it uses the app default. Each account shows its own balance; a main account also shows the balance including its secondary accounts. When creating a reserve account it must have a parent, and the `type` and `bankEntity` are inherited from the parent. In the accounts view, reserve and secondary accounts appear as clickable summary dashlets inside the parent account's card; choosing one opens Transactions filtered by that account.
- **Transactions**: debits, credits and transfers. Transfers move money between two accounts and do not count as income or expenses. When origin and destination use different currencies, the transfer asks for an exchange rate and the destination receives the converted amount; the last rate used for each currency pair and direction is remembered and preloaded next time.
- **Daily balances**: a background Web Worker recomputes the balance per account and per day after every change, propagating the movement to later dates without blocking the interface.
- **Scheduled payments**: recurring commitments (weekly, biweekly, monthly or bimonthly) with an approximate amount and a due date. Paying one creates the transaction, records the payment, updates the approximate amount and schedules the next occurrence.

## Sections

### Home

The summary dashlets live in a swiper whose first slide is always the total balance, the most important datum; available, reserved, income and expenses of the month and the number of accounts follow, with one slide set per currency in use, default currency first. Below them, **Account balances** has one card per account, **Latest transactions** lists the last movements with the avatar and name of the user who registered each one and **Scheduled payments · this month** lists the pending payments due in the current month, soonest first, followed by the ones already paid this month in green and marked as paid, with an alert that highlights overdue ones. Selecting a payment opens the scheduled section. The header carries a **New transaction** button that opens the transaction form directly. Every page header shows the total balance as the global reference of the current state.

When a section has nothing to show, it displays an icon, an explanation and a button to create what is missing (the first account, a transaction or a scheduled payment); if creating it needs an account, that button goes to Accounts.

### Transactions

Three dashlets (total income, total expenses and current balance), an area chart with the balance of the last 30 days and the transaction list. The list can be filtered by text, account, type and date range, sorted by date, description, account, type, amount or balance, and paginated. When the list shows a single account (account filter or a view with the account fixed), a **Balance** column adds the balance that account is left with after each movement. Every row offers edit and delete. The header creates a full transaction or opens a shortcut for a debit or a credit with the type already fixed.

### Accounts

The available and reserved totals are grouped by currency in a swiper that starts with the total balance, followed by a summary of **all accounts** (same cards as Home, one per main and secondary account) and then one expandable card per account. The total balance is also part of the page header. If there are no accounts, a single empty state offers to create the first one. While there are no accounts, the account selectors of the transaction, scheduled-payment and payment forms appear disabled with a notice explaining that an account is needed. Only one card is expanded at a time; its own summary swiper starts with the own balance and is followed by the family balance for main accounts, a dashlet for each reserve/secondary account (click it to open Transactions filtered by it), a 30-day area chart and the last movements (each row shows the author's avatar, the description, the date and the amount), with the account owner ("of {name}" plus a small avatar) on the same line as the account type, **View all** to open Transactions filtered by that account and the edit/delete actions. An account with movements cannot be deleted.

### Scheduled payments

**Scheduled · this month** groups the series into expandable cards: the pending payments due this month and, in green, the ones already paid this month. Each card shows the name, the frequency, the next due date (or the payment date when it is already paid), the amount and an overdue/due-today/paid badge. Series whose next occurrence falls outside the month stay available under **Upcoming**. The expanded card shows the detail, the last payments, a bar chart of payment variation and the **Pay** action (hidden once the month is paid). Registering a payment asks for the amount and date, creates the transaction and advances the due date according to the frequency.

### Settings

Users (create, edit, delete, switch the active profile, set or change a password), language (`en`/`es` or the system language), theme (system, light, dark), the default currency (used by accounts without their own currency and by the totals), how amounts show their currency (code after the amount or symbol before it) and the **backup** section. General balances are grouped by currency without converting between them: the default currency comes first and every additional currency in use gets its own dashlets.

## Data and privacy

All data lives in the browser's IndexedDB and never leaves the device. Clearing site data removes it.

**Backup**: *Export backup* downloads one JSON file with every user, account, transaction and scheduled payment (passwords travel only as their hash). *Restore backup* asks for confirmation and then replaces all the local data with the file, keeping the original relations; the app asks for the user password again afterwards. Restoring is not a merge: current local data is replaced. (In a development build the password gate is off, so restored profiles open without a password.)

Passwords are hashed, but the rest of the data is not encrypted at rest: anyone with access to the browser profile can read it.

## Install

Open `/zn-apps/finanzes/` and use the browser's install action (or the in-app prompt). The PWA works offline; icon sprites and the app shell are cached.
