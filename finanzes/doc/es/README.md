# Finanzes

PWA local-first para finanzas personales: varios perfiles, cuentas bancarias, billeteras y billeteras virtuales, movimientos, saldos diarios y pagos programados. Todo se guarda en el dispositivo con IndexedDB (Dexie); no hay servidor ni sincronización de cuentas.

## Qué hace

- **Usuarios**: crea uno o más perfiles. Cada perfil elige un avatar entre seis ilustraciones incluidas (gato, zorro, panda, rana, búho y robot) o sube una foto del dispositivo y la recorta con un marco circular antes de guardarla, que se muestra junto al nombre en el menú lateral, el selector de perfil y la lista de configuración. El usuario activo es dueño de las cuentas nuevas y queda registrado como autor de cada transacción; todos los perfiles comparten las mismas cuentas y transacciones. Cada usuario puede definir una contraseña local: se guarda como hash PBKDF2-SHA256 (nunca en texto claro) y se pide otra vez cada vez que se abre la app. Bloquea el perfil, no los datos del disco. En una build de desarrollo la puerta se desactiva, así que una copia de seguridad importada desde la app instalada se puede usar sin sus contraseñas.
- **Cuentas**: cuentas bancarias, billeteras y billeteras virtuales, con una cuenta principal opcional que agrupa a las secundarias y una marca de **reserva** para el dinero contabilizado aparte. Cada cuenta puede definir su propia **moneda**; sin una, usa la predeterminada de la app. Cada cuenta muestra su saldo propio; una cuenta principal muestra además el saldo con sus cuentas secundarias. Al crear una cuenta de reserva debe tener una cuenta principal, y hereda su `type` y `bankEntity` de ella. En la vista de cuentas, las cuentas reserva y secundarias aparecen como dashlets de resumen clicables dentro de la tarjeta de la cuenta principal; al elegir uno se abre Transacciones filtrado por esa cuenta.
- **Transacciones**: débitos, acreditaciones y transferencias. Las transferencias mueven dinero entre dos cuentas y no cuentan como ingresos ni egresos. Cuando el origen y el destino usan monedas distintas, la transferencia pide un coeficiente de cambio y el destino recibe el monto convertido; se recuerda el último coeficiente usado para cada par de monedas y su dirección, y se precarga la próxima vez.
- **Saldos diarios**: un Web Worker recalcula en segundo plano el saldo por cuenta y por día después de cada cambio, propagando el movimiento a las fechas posteriores sin bloquear la interfaz.
- **Pagos programados**: compromisos recurrentes (semanal, quincenal, mensual o bimestral) con un monto aproximado y una fecha de vencimiento. Al pagar se crea la transacción, se registra el pago, se actualiza el monto aproximado y se programa la próxima ocurrencia.

## Secciones

### Inicio

Los dashlets de resumen viven en un swiper cuya primera slide es siempre el saldo total, el dato más importante; después vienen disponible, en reservas, ingresos y egresos del mes y la cantidad de cuentas, con un juego de slides por cada moneda en uso, la predeterminada primero. Debajo, **Saldos por cuenta** tiene una tarjeta por cuenta, **Últimas transacciones** lista los últimos movimientos con el avatar y el nombre del usuario que registró cada uno y **Pagos programados · este mes** lista los pagos pendientes que vencen en el mes actual, del más cercano al más lejano, seguidos de los ya pagados este mes en verde y marcados como pagados, con una alerta que destaca los vencidos. Al elegir uno se abre la sección de programadas. El encabezado incluye un botón **Nueva transacción** que abre directamente el formulario de alta. El encabezado de todas las páginas muestra el saldo total como referencia global del estado.

Cuando una sección no tiene nada que mostrar, muestra un icono, una explicación y un botón para crear lo que falta (la primera cuenta, una transacción o un pago programado); si para crearlo hace falta una cuenta, el botón lleva a Cuentas.

### Transacciones

Tres dashlets (ingresos totales, egresos totales y saldo actual), un gráfico de área con el saldo de los últimos 30 días y el listado de transacciones. El listado se puede filtrar por texto, cuenta, tipo y rango de fechas, ordenar por fecha, descripción, cuenta, tipo, monto o saldo, y paginar. Cuando el listado muestra una sola cuenta (filtro por cuenta o una vista con la cuenta fijada), una columna **Saldo** agrega el saldo con el que queda esa cuenta después de cada movimiento. Cada fila ofrece editar y eliminar. El encabezado crea una transacción completa o abre un atajo para un débito o una acreditación con el tipo ya fijado.

### Cuentas

Los totales disponible y en reservas se agrupan por moneda en un swiper que empieza con el saldo total, a continuación aparece un resumen de **todas las cuentas** (las mismas tarjetas que en Inicio, una por cuenta principal y secundaria) y luego una tarjeta expandible por cuenta. El saldo total también forma parte del encabezado de la página. Si no hay cuentas, un único estado vacío ofrece crear la primera. Mientras no haya cuentas, los selectores de cuenta de los formularios de transacción, pago programado y pago aparecen deshabilitados con un aviso que explica que hace falta una cuenta. Solo se expande una tarjeta a la vez; su swiper de resumen empieza con el saldo propio y sigue con el saldo familiar en las cuentas principales, un dashlet por cada cuenta reserva o secundaria (al hacer clic se abre Transacciones filtrado por ella), un gráfico de área de 30 días y los últimos movimientos (cada fila muestra el avatar del autor, la descripción, la fecha y el monto), con el propietario de la cuenta ("de {name}" y un avatar pequeño) en la misma línea que el tipo de cuenta, **Ver todo** para abrir Transacciones filtrado por esa cuenta y las acciones de editar y eliminar. Una cuenta con movimientos no se puede eliminar.

### Programadas

**Programadas este mes** agrupa las series en tarjetas expandibles: los pagos pendientes que vencen este mes y, en verde, los que ya se pagaron este mes. Cada tarjeta muestra el nombre, la frecuencia, el próximo vencimiento (o la fecha del pago si ya está pagado), el monto y una etiqueta de vencido, vence hoy o pagado. Las series cuya próxima ocurrencia cae fuera del mes siguen disponibles en **Próximas**. La tarjeta expandida muestra el detalle, los últimos pagos, un gráfico de barras con la variación de los pagos y la acción **Pagar** (oculta cuando el mes ya está pagado). Al registrar un pago se piden el monto y la fecha, se crea la transacción y se avanza el vencimiento según la frecuencia.

### Configuración

Usuarios (crear, editar, eliminar, cambiar el perfil activo y definir o cambiar la contraseña), idioma (`en`/`es` o el del sistema), tema (sistema, claro, oscuro), la moneda predeterminada (la usan las cuentas sin moneda propia y los totales), cómo muestran su moneda los montos (sigla después del monto o símbolo antes) y la sección de **copia de seguridad**. Los balances generales se agrupan por moneda sin convertir entre ellas: la predeterminada va primero y cada moneda adicional en uso tiene sus propios dashlets.

## Datos y privacidad

Todos los datos viven en IndexedDB del navegador y nunca salen del dispositivo. Borrar los datos del sitio los elimina.

**Copia de seguridad**: *Exportar copia* descarga un único archivo JSON con todos los usuarios, cuentas, transacciones y pagos programados (las contraseñas viajan solo como su hash). *Restaurar copia* pide confirmación y luego reemplaza todos los datos locales con el archivo, conservando las relaciones originales; después la app vuelve a pedir la contraseña del usuario. Restaurar no combina: reemplaza los datos locales actuales. (En una build de desarrollo la puerta de contraseña está desactivada, por lo que los perfiles restaurados se abren sin contraseña.)

Las contraseñas están cifradas con hash, pero el resto de los datos no está cifrado en reposo: cualquiera con acceso al perfil del navegador puede leerlos.

## Instalación

Abre `/zn-apps/finanzes/` y usa la acción de instalación del navegador (o el aviso de la app). La PWA funciona sin conexión; los sprites de iconos y el armazón de la app quedan en caché.
