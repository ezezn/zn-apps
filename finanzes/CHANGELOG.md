# Changelog

## [0.3.0] - 2026-12-03

### Español
#### Tipo de cambio: Nuevas funcionalidades
- **Resumen**: Vista mensual de los pagos programados (pendientes y pagadas del mes, con las pagadas en verde success) y dashlets de resumen en un swiper con el balance siempre en la primera slide.
- **Detalles**:
  - Inicio muestra sólo los pagos **de este mes**: primero los pendientes por fecha de vencimiento y luego los ya pagados, marcados como **Pagado** y pintados con el rol **success**. La sección se titula **Pagos programados · este mes** y conserva la alerta de vencidos.
  - El estado "pagado este mes" se deriva de los pagos registrados (`payments[].paidAt`), no del `status` guardado, que vuelve a pendiente al programar la próxima ocurrencia.
  - Programadas agrupa en **Programadas este mes** los pendientes del mes y las pagadas del mes (tarjeta success, sin acción Pagar) y mantiene las series con vencimiento fuera del mes en **Próximas**. Los dashlets pasan a Pendientes este mes / **Pagadas este mes** / Vencidos / Monto pendiente del mes.
  - Los dashlets de resumen de **Inicio** y **Cuentas** se agrupan en un **swiper**: un resumen común por pantalla y, en Cuentas, además uno por cuenta dentro de su tarjeta expandida.
  - La **primera slide es siempre el balance** (saldo total en el resumen común y saldo propio en cada cuenta), por ser el dato más importante; le siguen disponible, reservas, ingresos, egresos y cantidad de cuentas, con una slide por moneda en uso.
  - El indicador inferior es de líneas y se navega con arrastre, teclado o el propio indicador, de modo que las flechas no tapen los montos.
  - Tests para la vista mensual derivada, el orden del swiper (balance primero) y las tarjetas pagadas en verde.

### English
#### Change type: New features
- **Summary**: Monthly view of scheduled payments (this month's pending and paid ones, paid cards in the success role) and summary dashlets grouped in a swiper with the balance always as the first slide.
- **Details**:
  - Home now lists only **this month's** payments: pending ones by due date first, then the ones already paid, marked **Paid** and painted with the **success** role. The section is titled **Scheduled payments · this month** and keeps the overdue alert.
  - "Paid this month" is derived from the registered payments (`payments[].paidAt`), not from the stored `status`, which returns to pending when the next occurrence is scheduled.
  - Scheduled payments groups **Scheduled · this month** (this month's pending plus the ones paid this month, as success cards without the Pay action) and keeps series due outside the month under **Upcoming**. The dashlets are now Pending this month / **Paid this month** / Overdue / Pending amount of the month.
  - The summary dashlets of **Home** and **Accounts** are grouped in a **swiper**: one common summary per screen and, on Accounts, one per account inside its expanded card.
  - The **first slide is always the balance** (total balance in the common summary, own balance in each account) because it is the most important datum; available, reserves, income, expenses and account count follow, with one slide per currency in use.
  - The bottom indicator uses lines and navigation works by drag, keyboard or the indicator itself, so arrows never cover the amounts.
  - Tests for the derived month view, the swiper order (balance first) and the paid success cards.

## [0.2.0] - 2026-12-02

### Español
#### Tipo de cambio: Nuevas funcionalidades
- **Resumen**: Moneda propia por cuenta, transferencias entre monedas con coeficiente de cambio, formato de monto configurable (sigla o símbolo), balances generales agrupados por moneda y cuentas reserva/secundarias como dashlets clicables.
- **Detalles**:
  - Cada cuenta puede definir su **moneda** (USD, ARS, EUR, MXN) en el popup de creación y edición. Sin moneda propia usa la predeterminada de Configuración, de forma dinámica.
  - Todos los montos de una cuenta —tarjetas, dashlets, gráficos, últimos movimientos, grilla y columna Saldo— se formatean con la moneda de esa cuenta; los totales globales mantienen la predeterminada.
  - Las **transferencias entre monedas distintas** piden un coeficiente de cambio y el destino recibe el monto convertido. Se recuerda el último coeficiente por par de monedas y dirección, y se precarga la próxima vez.
  - Nueva preferencia **Formato de monto** en Configuración: sigla después del monto (`1.200,00 ARS`) o símbolo antes (`$1.200,00`). Los símbolos se resuelven con un mapa explícito (`$`, `U$S`, `€`, `MX$`) porque `Intl` devuelve el código como símbolo en varias monedas y locales.
  - Los balances generales se agrupan por **moneda en uso**, sin convertir entre monedas: la predeterminada va primero y cada moneda adicional tiene su propio juego de dashlets en Inicio, Cuentas y el encabezado de página.
  - En la tarjeta de la cuenta principal, las cuentas **reserva y secundarias** se muestran como dashlets de resumen con su saldo propio; al hacer clic (o Enter/Espacio) se abre Transacciones filtrado por esa cuenta.
  - Tests para el formato de moneda, la conversión en deltas y saldos diarios, la agrupación por moneda, el recordado del coeficiente y los dashlets de subcuentas.

### English
#### Change type: New features
- **Summary**: Per-account currency, cross-currency transfers with an exchange rate, configurable amount format (code or symbol), general balances grouped by currency, and reserve/secondary accounts as clickable dashlets.
- **Details**:
  - Every account can set its own **currency** (USD, ARS, EUR, MXN) in the create/edit dialog. Without one it follows the app default from Settings dynamically.
  - Every amount of an account —cards, dashlets, charts, latest movements, grid and Balance column— is formatted with that account's currency; global totals stay in the default currency.
  - **Transfers between different currencies** ask for an exchange rate and the destination receives the converted amount. The last rate is remembered per currency pair and direction and preloaded next time.
  - New **Amount format** preference in Settings: code after the amount (`1,200.00 USD`) or symbol before it (`US$1,200.00`). Symbols come from an explicit map (`$`, `U$S`, `€`, `MX$`) because `Intl` falls back to the code for several currencies and locales.
  - General balances are grouped per **currency in use**, never converting between currencies: the default comes first and every additional currency gets its own set of dashlets on Home, Accounts and the page header.
  - In the main account card, **reserve and secondary accounts** are shown as summary dashlets with their own balance; clicking one (or Enter/Space) opens Transactions filtered by that account.
  - Tests for money formatting, conversion in deltas and daily balances, currency grouping, remembered exchange rates and the subaccount dashlets.
