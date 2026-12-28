# Zhell — manual de usuario

Zhell es una PWA local que funciona como **motor y ejecutor de aplicaciones definidas por datos**. Tú diseñas una colección (tipos de documento, atributos, listas y permisos) y Zhell la ejecuta sobre datos guardados en tu dispositivo.

## Conceptos

- **Colección / proyecto**: cada aplicación definida por ti. Tiene un nombre visual editable y un **identificador de proyecto** (`projectName`) en formato *slug* (por ejemplo `control-de-tareas`), generado a partir del nombre visual, sin acentos ni espacios. El identificador se usa para aislar la colección y se valida al crear y al guardar.
- **Tipo de documento**: define la forma de los documentos. Todo documento incluye siempre los atributos obligatorios **id**, **nombre**, **fecha de creación**, **fecha de modificación** y **creador**, además de los atributos personalizables que agregues. Cada atributo tiene uno de estos tipos: **texto de una sola línea**, **texto multilínea**, **opción simple**, **opciones múltiples**, **fecha**, **moneda**, **número**, **correo electrónico**, **URL**, **teléfono**, **color** y **selector de documento**. Cada tipo trae configuración por defecto de comportamiento, validación y visualización (cargada desde un JSON) que puede sobrescribirse por atributo: por ejemplo texto de una sola línea admite validación de obligatorio y patrón, texto multilínea puede habilitar texto con formato, las opciones pueden escribirse en línea o provenir de una lista configurada, fecha admite opciones de visualización y formato, moneda guarda monto + código de moneda y muestra dos decimales, teléfono valida el formato, color se guarda como string hexadecimal (`#RRGGBB`) y puede editarse con selector de color o campo hexadecimal, y el selector de documento restringe las opciones a tipos de documento y/o una lista configurada.
- **Lista**: consulta guardada sobre un tipo de documento, con filtros (campo, operador y valor) y orden. Cada tipo tiene siempre una **lista incorporada (builtin)** que muestra todos sus documentos, no admite filtros y toma su nombre del tipo de documento (por ejemplo, un tipo **Notas** genera la lista **Todas las Notas**).
- **Permisos**: visibilidad y edición de la colección, más permisos granulares de **lectura, creación, edición y eliminación** de documentos para otros usuarios. Cada permiso se aplica a *todos* (público), a *usuarios específicos* (por id de usuario) o *sólo al creador*. El creador conserva siempre todos los permisos.
- **Usuarios y roles**: el usuario inicial es **administrador** (`admin`). Los administradores crean, editan y eliminan usuarios y también pueden crear colecciones. Un **creador** (`creator`) puede crear colecciones y usarlas según los permisos de cada colección. Un **usuario** (`user`) sólo puede usar las colecciones cuyos permisos lo permitan y no puede editar definiciones de colecciones. El usuario activo se elige desde el menú del widget de usuario.

## Páginas

### 1. Inicio (lanzador)

Es la pantalla inicial y **no tiene barra de navegación de aplicación**. Muestra tarjetas de las colecciones que el usuario actual puede ver, con su nombre, descripción y creador.

- **Nueva colección**: crea una colección con nombre visual, descripción opcional y tipo de documento inicial, y abre directamente el editor. La lista incorporada se genera automáticamente a partir del tipo inicial, por lo que no se elige ninguna lista en el diálogo.
- **Abrir aplicación**: entra al ejecutor (deshabilitado si el usuario no tiene permiso de lectura de datos).
- **Editar**: disponible si el usuario puede editar la colección.
- El **widget de usuario** (avatar y nombre de usuario, arriba a la derecha en escritorio y en el aside maestro en móvil) despliega un menú para **cambiar de usuario** y, si eres administrador, para abrir la página **Usuarios**. El id de usuario se usa para evaluar permisos y queda como creador de los documentos nuevos; el nombre visible es sólo informativo.
- **Nueva colección** sólo está disponible para administradores y creadores.

### 2. Editor de colecciones (maestro-esclavo)

Se abre desde Inicio o al crear una colección. El panel **maestro** izquierdo agrupa secciones: datos generales, tipos de documento, listas y permisos. El panel **esclavo** muestra el formulario de la sección seleccionada.

- **Selector de colección**: el título de la colección en la cabecera del maestro es clicable, ocupa el ancho horizontal disponible de la cabecera y despliega un menú para cambiar a otra colección visible (sin entrada a Inicio: el propio selector permite moverse entre colecciones).
- **Ejecutar**: al final del panel maestro con un icono de play, abre el ejecutor de la colección; está deshabilitado mientras haya cambios sin guardar.
- **Widget de usuario**: se muestra a la derecha de la cabecera de contenido en escritorio y en el aside maestro en móvil, con el mismo menú de usuario que en Inicio.

- **Datos generales**: nombre visual, identificador de proyecto (se avisa si se normaliza), descripción y metadatos.
- **Tipos de documento**: nombre y descripción; lista de atributos predefinidos (fijos) y atributos personalizables. Al agregar un atributo eliges su tipo de una lista con un botón por cada tipo disponible. Cada atributo aparece como una card que se amplía para editar sus opciones generales: etiqueta, clave (nombre del atributo en el JSON del documento), tipo (se puede cambiar), obligatorio, valor por defecto (control adaptado al tipo: selector de color para `color`, interruptor para booleanos, selector para opciones, monto y moneda para `currency`…) y opciones cuando el tipo las usa (valor y etiqueta por opción). La card también muestra las opciones particulares del tipo en tres grupos: comportamiento, validación y visualización (por ejemplo longitud máxima y patrón en texto, origen y control de las opciones, formato de fecha, decimales y símbolos de moneda, mínimo y máximo numéricos, validaciones de correo, URL, teléfono y hexadecimal, o tipos de documento permitidos en el selector de documento).
- **Listas**: nombre, tipo de documento y filtros de consulta. La lista incorporada (builtin) no se puede renombrar, filtrar ni eliminar; su nombre se actualiza al cambiar el nombre del tipo de documento. Cada filtro combina campo, operador (`Igual a`, `Distinto de`, `Contiene`, `Mayor que`, `Mayor o igual que`, `Menor que`, `Menor o igual que`, `Está vacío`, `No está vacío`) y valor cuando aplica. Se configura además el campo y la dirección de orden.
- **Permisos**: alcance de visibilidad y edición de la colección, y reglas de datos de lectura, creación, edición y eliminación. En alcance restringido se escribe el id de usuario y se pulsa Enter para agregarlo a la lista.
- **Guardar cambios**: guardado explícito. Se valida la especificación (nombre, identificador, nombres de tipos y listas, claves y opciones de atributos) antes de escribir en la base de estructura de la colección y actualizar el catálogo compartido. Si cambias el identificador de proyecto, Zhell migra la estructura y los documentos existentes a la nueva carpeta aislada. Se muestra un aviso cuando hay cambios sin guardar.

### 3. Ejecutor de la aplicación

Consume la especificación guardada de la colección y actúa como aplicación para el usuario actual.

- Navegación lateral con los tipos de documento y sus listas (la lista por defecto primero). El título de la colección en la cabecera del maestro es clicable y despliega un menú selector de colecciones (sin entrada a Inicio) en lugar de un enlace de Inicio aparte; si el usuario puede editar la colección, el acceso al editor se muestra al final.
- **Widget de usuario**: se muestra a la derecha de la cabecera de contenido en escritorio y en el aside maestro en móvil.
- La tabla de documentos muestra nombre y atributos personalizables, con paginación y orden por columna. Los filtros de la lista activa se muestran como chips sobre la tabla.
- **Nuevo documento** y **Editar/Ver detalle** sólo aparecen si los permisos del usuario lo permiten. El detalle muestra los atributos predefinidos y personalizables en una vista de sólo lectura y ofrece editar o eliminar según permisos.
- Los estados de carga, colección inexistente, acceso denegado y colección sin tipos se muestran con mensajes claros y un botón para volver al inicio.

### 4. Usuarios (administrador)

Página independiente, aislada del resto de la app, a la que se accede desde **Crear y gestionar usuarios** en el menú del widget de usuario. Sólo los administradores pueden acceder; cualquier otro usuario vuelve a Inicio.

- Lista los usuarios existentes con su selector de rol y un botón para eliminarlos (no se puede eliminar ni degradar al último administrador).
- Crea usuarios nuevos con identificador, nombre visible y rol (`Administrador`, `Creador` o `Usuario`), mostrando qué permite cada rol.
- **Volver al inicio** regresa al lanzador.

## Almacenamiento

Todo se guarda localmente en el navegador con IndexedDB (Dexie):

- Un **catálogo compartido** con el registro de colecciones (nombre visual, creador, permisos y referencias a su carpeta aislada).
- Por cada colección, una carpeta lógica `zhell/<projectName>/` con dos bases separadas: **estructura** (especificación) y **datos** (documentos reales).

La colección se ejecuta sin conexión una vez cargada la PWA. La instalación y las actualizaciones se gestionan con los avisos estándar de la PWA.
