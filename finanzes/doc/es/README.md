# Finanzes

PWA local-first para finanzas personales: varios perfiles, cuentas bancarias, billeteras y billeteras virtuales, movimientos, saldos diarios y pagos programados. Todo se guarda en el dispositivo con IndexedDB (Dexie); no hay servidor ni sincronización de cuentas.

## Qué hace

- **Usuarios**: crea uno o más perfiles. El usuario activo es dueño de las cuentas nuevas y queda registrado como autor de cada transacción; todos los perfiles comparten las mismas cuentas y transacciones. Cada usuario puede definir una contraseña local: se guarda como hash PBKDF2-SHA256 (nunca en texto claro) y se pide otra vez cada vez que se abre la app. Bloquea el perfil, no los datos del disco.
- **Cuentas**: cuentas bancarias, billeteras y billeteras virtuales, con una cuenta principal opcional que agrupa a las secundarias y una marca de **reserva** para el dinero contabilizado aparte. Cada cuenta muestra su saldo propio; una cuenta principal muestra además el saldo con sus cuentas secundarias.
- **Transacciones**: débitos, acreditaciones y transferencias. Las transferencias mueven dinero entre dos cuentas y no cuentan como ingresos ni egresos.
- **Saldos diarios**: un Web Worker recalcula en segundo plano el saldo por cuenta y por día después de cada cambio, propagando el movimiento a las fechas posteriores sin bloquear la interfaz.
- **Pagos programados**: compromisos recurrentes (semanal, quincenal, mensual o bimestral) con un monto aproximado y una fecha de vencimiento. Al pagar se crea la transacción, se registra el pago, se actualiza el monto aproximado y se programa la próxima ocurrencia.

## Secciones

### Inicio

Dos pestañas agrupan los dashlets: **Transacciones** (ingresos y egresos del mes, saldo total) y **Cuentas** (saldo disponible, dinero en reservas, cantidad de cuentas). Debajo, **Próximos pagos** lista los pagos programados pendientes, del más cercano al más lejano, con una alerta que destaca los vencidos. Al elegir uno se abre la sección de programadas.

Cuando una sección no tiene nada que mostrar, muestra un icono, una explicación y un botón para crear lo que falta (la primera cuenta, una transacción o un pago programado); si para crearlo hace falta una cuenta, el botón lleva a Cuentas.

### Transacciones

Tres dashlets (ingresos totales, egresos totales y saldo actual), un gráfico de área con el saldo de los últimos 30 días y el listado de transacciones. El listado se puede filtrar por texto, cuenta, tipo y rango de fechas, ordenar por fecha, descripción, cuenta, tipo o monto, y paginar. Cada fila ofrece editar y eliminar. El encabezado crea una transacción completa o abre un atajo para un débito o una acreditación con el tipo ya fijado.

### Cuentas

Los tres totales (disponible, reservas y saldo total) preceden a una tarjeta por cuenta. Si no hay cuentas, un único estado vacío ofrece crear la primera. Mientras no haya cuentas, los selectores de cuenta de los formularios de transacción, pago programado y pago aparecen deshabilitados con un aviso que explica que hace falta una cuenta. Solo se expande una tarjeta a la vez; muestra el saldo propio, el saldo familiar en las cuentas principales, un gráfico de área de 30 días y los últimos movimientos, con **Ver todo** para abrir Transacciones filtrado por esa cuenta y las acciones de editar y eliminar. Una cuenta con movimientos no se puede eliminar.

### Programadas

Una tarjeta expandible por pago programado: nombre, frecuencia, próximo vencimiento, monto y una etiqueta de vencido o vence hoy. La tarjeta expandida muestra el detalle, los últimos pagos, un gráfico de barras con la variación de los pagos y la acción **Pagar**. Al registrar un pago se piden el monto y la fecha, se crea la transacción y se avanza el vencimiento según la frecuencia.

### Configuración

Usuarios (crear, editar, eliminar, cambiar el perfil activo y definir o cambiar la contraseña), idioma (`en`/`es` o el del sistema), tema (sistema, claro, oscuro), la moneda con la que se formatean todos los montos y la sección de **copia de seguridad**.

## Datos y privacidad

Todos los datos viven en IndexedDB del navegador y nunca salen del dispositivo. Borrar los datos del sitio los elimina.

**Copia de seguridad**: *Exportar copia* descarga un único archivo JSON con todos los usuarios, cuentas, transacciones y pagos programados (las contraseñas viajan solo como su hash). *Restaurar copia* pide confirmación y luego reemplaza todos los datos locales con el archivo, conservando las relaciones originales; después la app vuelve a pedir la contraseña del usuario. Restaurar no combina: reemplaza los datos locales actuales.

Las contraseñas están cifradas con hash, pero el resto de los datos no está cifrado en reposo: cualquiera con acceso al perfil del navegador puede leerlos.

## Instalación

Abre `/zn-apps/finanzes/` y usa la acción de instalación del navegador (o el aviso de la app). La PWA funciona sin conexión; los sprites de iconos y el armazón de la app quedan en caché.
