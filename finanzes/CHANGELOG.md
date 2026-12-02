# Changelog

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
