# Guía de trabajo y recursos de backend

Esta guía reúne mi forma de iniciar proyectos, trabajar y programar, junto con los recursos de backend. La guía de [recursos de frontend](./recursos-frontend.md) complementa estas pautas con herramientas y convenciones para las pantallas. Leé ambas al empezar un proyecto y utilizalas durante todo el desarrollo. Las decisiones particulares de cada proyecto quedan en su `RESUMEN.MD`.

Ante cada tarea, identificá qué recursos, ejemplos y formas de trabajo de ambas guías corresponden a lo pedido, aunque no los mencione por nombre. Consultá sus instrucciones, dependencias y limitaciones; reutilizá lo que el proyecto ya tenga e incorporá o adaptá los ejemplos pertinentes. Aplicá también las convenciones generales de esta guía, no solo las herramientas. Si mi pedido indica otra forma de resolverlo, seguí mi instrucción.

## Convenciones del proyecto

Antes de implementar un cambio, buscá el patrón correspondiente en esta guía y en el código del proyecto. Reutilizá la estructura y las convenciones acordadas. Si necesitás definir una convención nueva o apartarte de una existente, mostrame primero el cambio exacto y por qué hace falta. Esperá mi confirmación antes de aplicarlo.

Al crear un controlador, modelo o router, seguí la estructura del ejemplo correspondiente en `ejemplos/`. Para los controladores, usá como referencia el [controlador de clientes](../ejemplos/controllers/clientes.js). Para `main.js`, seguí el [ejemplo de inicio](../ejemplos/main.js), incluidos sus módulos nativos de Node y sus comentarios.

Todo lo que está en `ejemplos/` es un punto de partida para los proyectos. Según lo que necesite cada sistema, algunos archivos pueden copiarse sin cambios y otros requieren adaptación. Por ejemplo, el servicio de cotización del dólar puede resultar utilizable tal como está, mientras que el controlador de clientes muestra una estructura que se adapta a cada proyecto.

La primera vez que necesites un servicio de `ejemplos/services/` y todavía no esté en el proyecto, mostrame qué archivos incorporarías y si proponés copiarlos tal cual o adaptarlos. Si proponés adaptaciones, indicá cuáles y por qué. Consultame cómo prefiero incorporarlo y esperá mi confirmación antes de copiarlo o modificarlo en el proyecto.

Nombrá las constantes declaradas al nivel del módulo en `UPPER_SNAKE_CASE`, como `R2_PUBLIC_BUCKET`.

En los servicios, exportá cada función pública directamente en su declaración con `module.exports.nombre = function(...)`, como en `services/utils.js`.

Cuando te pida una corrección, tocá solo lo necesario. Conservá la estructura, los nombres y los comentarios del código existente. Si la corrección cambia lo que explica un comentario, actualizalo junto con el código.

Antes de entregar, revisá los cambios, los lugares afectados y las llamadas entre funciones contra lo que te pedí y el patrón acordado. No crees ni ejecutes tests, ya sean automatizados, manuales o temporales, salvo que te lo indique expresamente para la tarea o hayamos acordado una estrategia de pruebas para el proyecto que los autorice. Sin esa autorización, limitate a la revisión del código e indicá qué comportamiento quedó sin probar.

## Al iniciar un proyecto

1. Preguntame de qué se trata el desarrollo, quién lo va a usar y qué tiene que poder hacer. Si detectás dudas o tenés una sugerencia que cambia el alcance, planteala antes de avanzar.
2. Preguntame cuántos usuarios simultáneos estimamos en el uso habitual y en los picos, qué operaciones van a concentrar la carga, como las altas frecuentes de registros, y dónde puede haber cuellos de botella.
3. Preguntame si el sistema será de uso simple o multitenant, con datos separados por organización o cuenta. Si es multitenant, acordá cómo se van a separar esos datos y qué campo identifica al tenant cuando se comparten colecciones.
4. Preguntame si se va a usar MongoDB, MySQL o si el proyecto va a funcionar sin base de datos.
5. Preguntame si habrá cobros con Mercado Pago y, si corresponde, si serán mensuales, anuales o bajo demanda según el consumo.
6. Preguntame si los administradores o usuarios podrán subir archivos. Si habrá subidas, confirmá si se guardan en el servidor con Multer o en R2. Para las subidas locales, consultá si se organizan en carpetas por cliente, por tipo de archivo o con otra estrategia.
7. Preguntame si quiero usar tests y, en caso afirmativo, acordá qué casos o cambios justifican crearlos y ejecutarlos. Si no autorizo una estrategia, no crees ni ejecutes tests por defecto.
8. Escribí las decisiones y las dudas abiertas en `RESUMEN.MD`. Si el proyecto ya tiene ese archivo, consultalo y actualizalo con lo que acordemos.

### Plantilla para `RESUMEN.MD`

```markdown
# Resumen del proyecto

## Objetivo y alcance inicial

## Usuarios y acciones principales

## Usuarios simultáneos, carga y cuellos de botella

## Uso simple o multitenant

## Base de datos

## Cobros y modalidad

## Subidas y almacenamiento de archivos

## Estrategia de pruebas

## Decisiones y dudas pendientes
```

## Antes de escribir un controlador o una página

Si vas a crear un controlador, agregarle funciones o trabajar en el código de una página del frontend, mostrame primero qué funciones proponés. Para cada una, indicá su nombre, qué va a hacer y, cuando aplique, qué ruta o acción de la página la va a llamar. Si podés reutilizar una función existente, incluila en la propuesta. Esperá mi confirmación antes de escribir el código de ese cambio. La idea es agrupar las operaciones que resuelven una misma responsabilidad y evitar funciones demasiado pequeñas.

## Antes de modificar un modelo

Antes de agregar un campo a un modelo, explicame qué dato querés guardar, para qué se va a usar y si algún campo existente ya cubre esa necesidad. Esperá mi confirmación antes de agregarlo. La idea es mantener una estructura homogénea a lo largo de la vida del proyecto y que cada propiedad cumpla un propósito concreto.

Antes de agregar un setter, un validador de campo o un índice compuesto o parcial a un modelo de Mongoose, explicame qué resolvería y consultame si lo aplicamos.

## Cambios de comportamiento y retrocompatibilidad

Si un cambio modifica un comportamiento existente y proponés mantener el anterior por retrocompatibilidad, explicame qué cambia y qué usuarios, integraciones o datos dependen del comportamiento previo. Preguntame si hace falta conservarlo y esperá mi confirmación antes de implementar la retrocompatibilidad. Muchos de mis proyectos pueden adoptar el comportamiento nuevo directamente.

## Estructura de un proyecto

| Ruta | Uso |
| --- | --- |
| `controllers/` | Acciones por entidad, llamadas desde una ruta o desde el backend. Ejemplos `clientes.js`, `productos.js` y `proveedores.js`. |
| `models/` | Modelos y esquemas de Mongoose cuando se usa MongoDB. |
| `routes/` | Rutas de Express que conectan métodos y rutas HTTP con los controladores. Allí se aplican, cuando corresponde, los middlewares de validación de login y permisos, rate limit y subida de archivos con Multer antes de llamar al controlador. |
| `middlewares/` | Lógica compartida de sesión, permisos, límites de solicitudes, subidas y seguridad con `seguridad-helmet.js`. |
| `services/` | Servicios del backend para conexiones a bases de datos, archivos, R2, registros y contadores. Usá el [catálogo de servicios reutilizables](#servicios-reutilizables) al incorporarlos a un proyecto. |
| `configuraciones/` | Datos de configuración definidos en código, como un catálogo de planes. [Ejemplo de planes](../ejemplos/configuraciones/planes.js). |
| `scripts/` | Scripts de uso y administración del sistema, ejecutados desde la terminal. [Ejemplo para administrar usuarios](../ejemplos/scripts/usuarios.js). |
| `casos-de-uso/` | Un documento por pantalla que describe sus funciones y las condiciones en que se ejecutan. |
| `public/views/partials/` | Parciales EJS compartidos por las páginas. Incluye los ejemplos de metadatos, estilos, scripts y dashboard. |
| `public/views/pages/` | Páginas del frontend renderizadas con EJS. |
| `public/views/html/` | Páginas HTML sin procesamiento de EJS. |
| `public/views/printables/` | Plantillas HTML para imprimir. |
| `public/css/` | Estilos propios del proyecto. |
| `public/js/` | JavaScript de cada página, por ejemplo `clientes.js` para `clientes.html`. |
| `public/resources/cdns/` | Copias locales de recursos que podrían cargarse desde una CDN, agrupadas por librería. Ejemplos Bootstrap, Font Awesome y jQuery. |
| `public/resources/media/` | Imágenes, favicon y otros archivos multimedia de las páginas. |
| `uploads/` | Archivos subidos al servidor cuando se elige almacenamiento local. |
| `main.js` | Punto de entrada del proceso. |
| `package.json` | Dependencias, scripts y configuración de compilación si el proyecto usa Electron. |
| `package-lock.json` | Archivo que genera npm al instalar las dependencias. |
| `.env-example` | Nombres de las variables de entorno y valores de ejemplo. Agregá comentarios cuando ayuden a completarlas. |
| `.env` | Copia local de `.env-example` con los valores del entorno de uso. |
| `.gitignore` | Incluí `/uploads`, `.env` y `/node_modules` entre las exclusiones por defecto. |
| `services/backuper.js` | Proceso independiente para programar respaldos y enviarlos a R2 cuando se acuerde esa estrategia. |

Las vistas EJS, las páginas HTML y las plantillas de impresión pueden incluir JavaScript embebido. Los estilos compartidos con otros proyectos pueden venir en los recursos de `public/resources/`.

Los recursos de frontend revisados y sus dependencias se describen en [recursos de frontend](./recursos-frontend.md).

Las páginas de ejemplo [403](../ejemplos/public/views/html/403.html), [404](../ejemplos/public/views/html/404.html) y [resultado de Mercado Pago](../ejemplos/public/views/html/mensaje-mercadopago.html) comparten [sus estilos](../ejemplos/public/css/paginas-sistema.css). Al incorporarlas, copiá el CSS a `public/css/`, adaptá la marca y el enlace al panel. Sus botones de cierre de sesión envían un POST a `/logout`. El ejemplo de `main.js` acepta tanto GET como POST para cerrar la sesión y volver al inicio.

El proceso de backups carga las variables del archivo `.env` con `process.loadEnvFile()` antes de importar los servicios. Los horarios configurados en `TIME_FIRST_BACKUP`, `TIME_SECOND_BACKUP`, `TIME_THIRT_BACKUP` y `TIME_FOUR_BACKUP` usan la hora de Buenos Aires. Los archivos locales se guardan en `uploads/backups/` y se conservan los cinco más recientes. El proceso no borra respaldos de R2: la eliminación por antigüedad debe configurarse mediante una política de ciclo de vida en el bucket. Las fechas de los logs usan la zona horaria local del servidor.

Para generar un respaldo inmediato, ejecutá `npm run backup:now` desde la raíz del proyecto. El comando ejecuta el backup una vez y termina.

El [script de usuarios](../ejemplos/scripts/usuarios.js) usa el [modelo de ejemplo](../ejemplos/models/usuarios.js), `services/db-mongo.js` y `services/utils.js`. Copiá el script a `scripts/` y el modelo a `models/` del proyecto, y adaptalos a sus campos y reglas. `npm run usuario:habilitar -- correo@ejemplo.com contraseña` habilita un usuario existente o crea uno nuevo con esa contraseña. Si ya está habilitado, lo informa sin modificarlo. La contraseña solo es necesaria al crear el usuario. `npm run usuario:deshabilitar -- correo@ejemplo.com` deshabilita al usuario si existe y está habilitado; en caso contrario informa la situación sin modificar datos. Si faltan argumentos, el script muestra cómo utilizar ambos comandos. El sistema debe aplicar el campo `habilitado` al autenticar o autorizar usuarios.

El [package.json de ejemplo](../ejemplos/package.json) es una base: al iniciar un proyecto, copialo a la raíz, adaptá su nombre y los nombres de los procesos en sus scripts, y conservá las dependencias que se usen. Copiá y adaptá también el [ejemplo de variables](../ejemplos/.env-example) como `.env-example` del proyecto y creá `.env` con los valores correspondientes. Con Node.js 22.21 o posterior, `npm install` instala las dependencias, `npm start` inicia el `main.js` del proyecto con PM2 y `npm run start:backup` inicia el backup por separado. Ejecutá los comandos desde la raíz del proyecto para que ambos procesos encuentren `.env`. Cada proceso tiene un umbral de reinicio de 512 MB. El proyecto debe tener su propio `main.js`; el respaldo requiere además `mongodump` instalado y al menos un horario configurado. Para reanudar los procesos después de reiniciar el servidor, configurá el inicio automático de PM2 y guardá la lista de procesos.

## Casos de uso por pantalla

Guardá en `casos-de-uso/` un archivo con el nombre de cada pantalla. Para cada función, indicá quién puede usarla y qué requisitos debe cumplir, qué acción o evento la dispara, cómo se ejecuta y qué resultado espera el usuario. Documentá también sus limitaciones y hasta dónde llega la responsabilidad de la pantalla. Registrá como pendientes las decisiones que todavía no se hayan tomado. [Ejemplo de la pantalla `index`](../ejemplos/casos-de-uso/index.md)

## Controladores

Ordená cada archivo con los imports al comienzo, seguidos por las constantes y variables del módulo, las funciones internas y las funciones exportadas. Prefijá las funciones internas con `_`. Dejá los cron de la entidad al final del archivo e indicá cuándo se ejecuta cada uno en un comentario encima de su declaración. Por ejemplo, un cron de pedidos puede marcar como abandonados los pedidos que llevan 48 horas sin validarse.

Los handlers de Express reciben `req` y `res`, y `next` cuando lo requieren. Encapsulá su lógica en `try/catch`. Dentro de cada función, separá con líneas en blanco la obtención de datos, las validaciones, la ejecución y la devolución de la respuesta. Cuando una validación debe cortar la ejecución, lanzá un error con el mensaje y dejá que el `catch` determine el estado HTTP y comunique el error.

Usá Zod. Para validar un objeto o modelo del controlador, declará su esquema después de los imports y antes de las funciones, de modo que puedan compartirlo. [Ejemplo en clientes](../ejemplos/controllers/clientes.js)

Para datos aislados, evaluá si alcanza con `utils.getNumber`, `utils.getBoolean` o `utils.validateString` para email, contraseña, UUID, ObjectId o IPv4. Si no alcanza y es necesario, usá un esquema Zod acotado dentro de la función del controlador.

Cuando las reglas de un dato puedan compartir un mensaje, encadenalas en la misma línea y aplicá el esquema al valor recibido. [Validación con Zod](https://zod.dev/basics)

```js
const nombreValidado = z.string().trim().min(2).max(50).safeParse(nombre);
if (!nombreValidado.success) throw new Error("El nombre debe tener entre 2 y 50 caracteres");
```

En consultas de Mongoose, terminá con `.lean()` cuando alcance con recibir objetos simples. Cuando encadenes tres o más llamadas, poné cada llamada siguiente en su propia línea. [Consultas con `lean()` en Mongoose](https://mongoosejs.com/docs/tutorials/lean.html)

Usá `.select()` solo para excluir datos privados, como contraseñas, o para reducir la carga de documentos con campos `Mixed`, muchos datos o valores grandes. Pasá la proyección directamente en la consulta, como en `.select("-contrasena")`. Para un documento con campos simples como `_id`, `nombre`, `email` y `eliminado`, devolvelo completo.

```js
const resultado = await clientes.find(filtro)
    .skip(desde)
    .limit(limite)
    .lean();
```

Para un registro de clientes, por ejemplo, el orden sería leer el correo y la contraseña, validarlos, consultar si el cliente existe, generar el hash de la contraseña, crear el cliente, guardar la sesión y responder.

## Modelos de Mongoose

Importá `mongoose` primero. Si el esquema usa `ObjectId` o `Mixed`, usá los alias `oid` y `mixed`. Definí el esquema con el nombre explícito de la colección y `timestamps: true`. Después declará los índices, registrá el modelo y exportalo.

Salvo que se especifique lo contrario, todos los modelos o colecciones deben incluir la propiedad `eliminado` con valor inicial `false`, incluso si el sistema no ofrece una función para eliminar esos datos. Cuando se implemente una eliminación, debe ser lógica: marcá `eliminado` como `true` y excluí los documentos eliminados de las consultas habituales.

```js
const mongoose = require("mongoose");

const proveedorSchema = new mongoose.Schema({
    nombre: String,
    direccion: String,
    telefono: String,
    saldo: Number,
    eliminado: { type: Boolean, default: false },
}, {
    collection: "proveedores",
    timestamps: true,
});

proveedorSchema.index({ nombre: 1 });

module.exports = mongoose.model("Proveedor", proveedorSchema);
```

### Registros y contadores

Incluí `registros` y `contadores` en los proyectos con MongoDB, junto con sus servicios en `services/registros.js` y `services/contadores.js`. Si el proyecto usa MySQL o funciona sin base de datos, anotá en el resumen si necesita capacidades equivalentes y cómo se van a resolver.

- `registros` guarda valores de uso interno, como el último respaldo o la estrategia de respaldo. El modelo lleva una `llave` de texto requerida e indexada y un `tipo` (`string`, `number` o `mixed`, con `null` por defecto). Los campos `valorString`, `valorNumber` y `valorMixed` tienen como valores por defecto `""`, `0` y `0`, respectivamente.
- `contadores` guarda un `valor` numérico por `llave`, por ejemplo el último número de factura. Para sumar o restar, usá `$inc`. Para asignar un valor, usá `$set`. Si se usa `upsert`, un índice único sobre `llave` evita crear contadores duplicados cuando dos procesos intentan crear la misma llave a la vez. [Upsert con índice único en MongoDB](https://www.mongodb.com/docs/manual/reference/method/db.collection.findandmodify/#upsert-with-unique-index)

Los dos esquemas llevan nombre explícito de colección y `timestamps: true`. Al incorporar estos servicios, copiá sus modelos a `models/` del proyecto. [Modelo Registro](../ejemplos/models/registros.js), [modelo Contador](../ejemplos/models/contadores.js)

## Servicios reutilizables

Los archivos de referencia están en `ejemplos/services/`. Al incorporarlos a un proyecto, respetá el procedimiento de consulta indicado en las convenciones, tomá como guía la ubicación bajo `services/` y registrá en `RESUMEN.MD` las decisiones de integración que correspondan.

| Archivo de referencia | Ubicación sugerida en el proyecto | Cuándo usarlo |
| --- | --- | --- |
| [`db-mongo.js`](../ejemplos/services/db-mongo.js) | `services/db-mongo.js` | Para conectar Mongoose, ejecutar transacciones y preparar consultas por tenant en colecciones compartidas. |
| [`registros.js`](../ejemplos/services/registros.js) | `services/registros.js` | Para leer y guardar valores internos por llave, como la fecha del último respaldo. |
| [`contadores.js`](../ejemplos/services/contadores.js) | `services/contadores.js` | Para consultar, asignar o modificar un valor numérico por llave. |
| [`cotizacion-dolar.js`](../ejemplos/services/cotizacion-dolar.js) | `services/cotizacion-dolar.js` | Para actualizar y consultar las cotizaciones del dólar cuando el proyecto las necesite. |
| [`r2-prefirmado.js`](../ejemplos/services/r2-prefirmado.js) | `services/r2-prefirmado.js` | Para permitir subidas directas a R2 con una URL temporal y registrar su estado en MongoDB. |
| [`mercadopago.js`](../ejemplos/services/mercadopago.js) | `services/mercadopago.js` | Para crear enlaces de pago de planes y registrar su estado. |
| [`openai.js`](../ejemplos/services/openai.js) | `services/openai.js` | Para procesar texto e imágenes, transcribir audio, buscar en la web y elegir entre opciones, con registro de uso. |
| [`whatsapp.js`](../ejemplos/services/whatsapp.js) | `services/whatsapp.js` | Para recibir notificaciones de WhatsApp, descargar archivos, enviar mensajes y actualizar su estado de entrega. |
| [`utils.js`](../ejemplos/services/utils.js) | `services/utils.js` | Funciones compartidas por todo el backend. |

### Conexión a MongoDB

`db-mongo.js` requiere `mongoose` y la variable `MONGO_URI`. Cargá las variables de entorno antes de usarlo y dejá `MONGO_URI` en `.env-example` con un valor de ejemplo.

| Función | Uso |
| --- | --- |
| `connectDB()` | Llamala en el arranque antes de habilitar las rutas que dependen de MongoDB. Conecta Mongoose con `MONGO_URI`, identifica la topología y avisa una sola vez si MongoDB es una instancia independiente. Reutiliza la conexión. Si falla el arranque, el módulo termina el proceso. |
| `checkDatabase(req, res, next)` | Middleware de Express que responde con HTTP `503` si la conexión aún no está lista y llama a `next()` cuando está conectada. |
| `ejecutarTransaccion(accion)` | Usa la topología detectada al conectar. Ejecuta `accion(session)` dentro de una transacción en un replica set o clúster fragmentado y `accion(null)` en una instancia independiente. Devuelve el resultado de la acción. |
| `consultaTenant(model, sessionData, tenantIdKey)` | Prepara consultas, altas, actualizaciones y bajas para el tenant de la sesión autenticada. `tenantIdKey` es el nombre del campo, presente en la sesión y al nivel principal del modelo. |

Pasá la sesión a cada operación que deba participar de la transacción. En las operaciones que dependan de revertir varios cambios juntos, definí si el proyecto requiere un entorno con soporte de transacciones. [Transacciones en Mongoose](https://mongoosejs.com/docs/transactions.html)

### Registros por llave

El servicio importa el modelo desde `models/registros.js` del proyecto. La llave es una cadena no vacía.

| Llamada | Resultado |
| --- | --- |
| `getRegistro(llave)` | Devuelve el valor correspondiente al tipo guardado, o `null` si la llave aún no existe. |
| `setRegistro(llave, valor, tipo = "mixed")` | Crea o actualiza el registro y devuelve `true`. Usa el tipo indicado al crear y conserva el tipo guardado al actualizar. |

Si varias solicitudes pueden crear la misma llave en simultáneo, usá un índice único sobre `llave` para mantener un solo registro por llave.

### Cotizaciones del dólar

Cuando el proyecto necesite cotizaciones del dólar, incorporá e importá `services/cotizacion-dolar.js` y usá su función para consultarlas. El servicio consulta cada tres horas las cotizaciones de Argentina en [DolarApi](https://dolarapi.com/docs/argentina/operations/get-dolares) y guarda la última respuesta en la llave `cotizaciones_dolar` mediante `services/registros.js`. Se apoya en el [modelo de registros existente](../ejemplos/models/registros.js); copiá ese modelo a `models/` junto con el servicio de registros al incorporarlo a un proyecto. La llave usa el tipo `mixed` y contiene `fuente`, `fechaConsulta` y el array `cotizaciones` recibido de la API. Cada cotización puede incluir compra, venta y la fecha de actualización de la fuente; la API puede devolver valores nulos.

Para consultar el último conjunto disponible desde el backend, importá el servicio y usá `await cotizacionDolar.obtenerCotizacion()`. Devuelve el objeto guardado con la fuente, la fecha de consulta y las cotizaciones, o `null` si todavía no hay datos. El cron se registra al importar el servicio, como se muestra comentado en `ejemplos/main.js`, y se ejecuta a las 0, 3, 6, 9, 12, 15, 18 y 21 horas de la zona horaria del servidor. No consulta al iniciar. Si falla una actualización, se registra el error y se conserva el último valor guardado. Cargá el servicio en un proceso activo y con conexión a MongoDB; si se ejecutan varias instancias, elegí una sola para evitar consultas duplicadas.

### Contadores por llave

El servicio importa el modelo desde `models/contadores.js` del proyecto. La llave es una cadena no vacía.

| Llamada | Resultado esperado |
| --- | --- |
| `getContador(llave)` | Devuelve el valor actual, o `0` cuando la llave todavía no existe. |
| `setContador(llave)` o `setContador(llave, "incr")` | Suma `1` y devuelve el valor actualizado. |
| `setContador(llave, "decr")` | Resta `1` y devuelve el valor actualizado. |
| `setContador(llave, "+10")` o `setContador(llave, "-10")` | Suma o resta la cantidad y devuelve el valor actualizado. |
| `setContador(llave, 10)` o `setContador(llave, "10")` | Asigna el valor indicado y lo devuelve. |

Si la llave todavía no existe, la escritura crea el contador en MongoDB. Los desplazamientos parten de `0`. El servicio rechaza valores no finitos y operaciones inválidas.

### Subida directa a R2 con URL prefirmada

El módulo usa `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner` y `utils.simplifyString` del proyecto. Configurá `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` y `R2_PUBLIC_BUCKET` en el servidor. El servicio importa el modelo desde `models/uploads-r2.js` del proyecto y recibe el `eid` de la entidad autenticada.

1. El backend llama a `generarPresignedUrl({ eid, key, mime, size })`. Devuelve una URL de `PUT` que vence a los 60 segundos y registra la subida como pendiente (`uploaded: false`). El registro guarda la entidad, el nombre del archivo, la clave, el tamaño declarado y el tipo MIME.
2. El cliente usa la URL para subir el archivo directamente al bucket. Si se firmó un `Content-Type`, el cliente debe enviar ese mismo valor en el `PUT`. [URLs prefirmadas de Cloudflare R2](https://developers.cloudflare.com/r2/api/s3/presigned-urls/)
3. Después del `PUT`, el backend llama a `confirmarPrefirmado({ eid, key })`. El módulo busca el registro por entidad y clave y marca `uploaded: true` en MongoDB. La comprobación de que el objeto esté en R2 queda pendiente si el flujo la requiere.

`sanitizeFilename(filename)` usa `utils.simplifyString` y convierte la extensión a minúsculas. Si `key` es una cadena, las dos funciones usan la clave tal como llega. La variante que recibe un array de segmentos falla al intentar asignar un valor a `key.at(-1)`. Si se necesita que `confirmarPrefirmado()` devuelva el documento actualizado, la opción es `returnDocument: "after"`. [Retorno de `findOneAndUpdate()` en Mongoose](https://mongoosejs.com/docs/tutorials/findoneandupdate.html)

### Mercado Pago

El servicio usa el SDK `mercadopago`, `axios`, `node-cron`, `services/utils.js`, `configuraciones/planes.js` y `models/pago-mercadopago.js`. Copiá y adaptá el [catálogo de ejemplo](../ejemplos/configuraciones/planes.js), el [modelo](../ejemplos/models/pago-mercadopago.js), las [rutas de ejemplo](../ejemplos/routes/mercadopago.js) y la [página de retorno](../ejemplos/public/views/html/mensaje-mercadopago.html). Montá el router en la raíz desde `main.js` cuando el proyecto utilice Mercado Pago.

Configurá `MERCADO_PAGO_ACCESS_TOKEN`, `MERCADO_PAGO_BASE_URL` y `MERCADO_PAGO_WEBHOOK_SECRET`. `MERCADO_PAGO_VIGENCIA_HORAS` define la vigencia del enlace y usa 24 horas por defecto. La URL base debe ser pública y accesible por HTTPS. Si la sesión contiene `req.session.data.referenciaCliente`, se guarda para asociar el pago al cliente del proyecto.

| Función | Uso |
| --- | --- |
| `obtenerLink(req, res)` | Recibe `plan` y `meses` en el body. Calcula el importe con el precio mensual del catálogo, crea un pago pendiente con UUID y devuelve el enlace. |
| `validarPago(req, res)` | Recibe la notificación y consulta a Mercado Pago. Confirma el registro por su referencia externa cuando el pago está aprobado y coinciden el importe y la moneda. |
| `mostrarResultado(req, res)` | Sirve la página única de resultado. La query `estado` selecciona el mensaje de retorno. |

El cron revisa cada hora los pagos pendientes cuya vigencia terminó y los marca como vencidos. Si una notificación posterior confirma un pago aprobado, también puede pasar de vencido a confirmado. El estado de la página de retorno es informativo; la confirmación del pago se registra a partir de la notificación. El vencimiento de la preferencia y el de un medio de pago offline pueden ser diferentes.

### OpenAI

El servicio usa `fetch` y requiere `OPENAI_API_KEY` y el modelo `models/uso-openai.js` del proyecto con una conexión activa a MongoDB. Copiá el [modelo de ejemplo](../ejemplos/models/uso-openai.js) a `models/` del proyecto. Para transcribir audio también usa `music-metadata`, que lee la duración del archivo.

| Función | Uso |
| --- | --- |
| `procesarTexto(texto, opciones)` | Envía texto con instrucciones opcionales. Devuelve texto, incluido JSON como cadena con `json: true`, o un valor JSON ya interpretado si se proporciona `esquema: { nombre, schema }`. |
| `procesarImagen(imagenUrl, prompt, opciones)` | Analiza una imagen desde una URL HTTP(S) o una URL de datos de imagen. Admite las mismas opciones de salida que el texto. |
| `transcribirAudio(buffer, mimeType, opciones)` | Transcribe en español un `Buffer` de hasta 15 MB y devuelve el texto y los segundos contabilizados. Si los metadatos carecen de una duración válida, admite `duracionGrabacionSegundos` de hasta 120 segundos. |
| `procesarBusquedaWeb(consulta, opciones)` | Solicita una búsqueda web y devuelve el resultado y las fuentes que la API cite. |
| `procesarDecision(prompt, opciones, configuracion)` | Llama al endpoint de Decisions para elegir entre 2 y 255 valores únicos de tipo texto o booleano, con descripciones opcionales. Devuelve la opción con su confianza o una negativa de la API. |

Las consultas devuelven el resultado, los tokens informados y el tiempo de respuesta. Se puede asociar el uso con `conversacionId` y `mensajeId`, y cancelar una consulta con `signal`. Configurá los modelos con `OPENAI_MODEL`, `OPENAI_DECISIONS_MODEL` y `OPENAI_TRANSCRIPTION_MODEL` (también se admite `OPENAI_AUDIO_MODEL` para audio). Cada llamada admite la selección explícita de modelo en sus opciones o configuración.

Las opciones de configuración se pasan a la API según la función utilizada. Decisions usa `modelo`, `instrucciones`, `nombre` y `safetyIdentifier`, y la transcripción devuelve texto. La API correspondiente puede rechazar parámetros inválidos; validá los datos ingresados por el usuario en el punto de entrada del proyecto.

Antes de enviar cada solicitud se reserva cupo en el registro de uso. El mes se mide en UTC y los valores predeterminados son 1000 consultas de texto, imagen y decisiones, 100 búsquedas web y 3600 segundos de audio. Una búsqueda consume también una consulta. Podés ajustar estos cupos con `LLM_MONTHLY_TEXT_QUERY_LIMIT`, `LLM_MONTHLY_WEB_SEARCH_LIMIT` y `LLM_MONTHLY_AUDIO_SECONDS_LIMIT`. La reserva se serializa dentro de cada proceso. Para aplicar un mismo cupo entre varios procesos, coordiná la reserva en MongoDB.

### WhatsApp

El envío y la descarga usan `WHATSAPP_ACCESS_TOKEN` y el `WHATSAPP_PHONE_NUMBER_ID` predeterminado. La versión de Graph API y la URL base se pueden definir con `WHATSAPP_API_VERSION` y `WHATSAPP_GRAPH_API_URL`. Para el webhook, configurá `WEBHOOK_VERIFY_TOKEN` y `WHATSAPP_APP_SECRET`, y hacé que el parser JSON de Express conserve los bytes originales en `req.rawBody` para verificar la firma.

| Función | Uso |
| --- | --- |
| `configurarWebhook(req, res)` | Atiende el `GET` de verificación de Meta. Devuelve el desafío si el token y el modo de suscripción son válidos. |
| `recibirMensajeWebhook(req, res)` | Atiende el `POST` del webhook. Verifica la firma, responde `200` y procesa los estados del lote. Cada proyecto debe incorporar el procesamiento de los mensajes entrantes. |
| `registrarEstado(estado)` | Actualiza las fechas de entrega o lectura de mensajes salientes y su copia en la conversación cuando corresponde. Ante un fallo de entrega sin registro de entrega ni lectura, lo registra en los logs. |
| `obtenerMediaDesdeWhatsapp(mediaId, opciones)` | Pide la URL de descarga y devuelve `{ buffer, mimeType }`. Limita la descarga a 15 MB de forma predeterminada, con un límite ajustable mediante `maxBytes`. |
| `enviarMensaje({ to, text, phoneNumberId, replyToMessageId })` | Envía hasta 4096 caracteres de texto y devuelve la respuesta de la API. `replyToMessageId` permite responder a un mensaje. |
| `enviarMensajeConImagen({ to, text, imageUrl, phoneNumberId, replyToMessageId })` | Envía una imagen desde una URL HTTP(S) con un texto opcional de hasta 1024 caracteres. Devuelve la respuesta de la API. |

Para integrar el servicio, copiá los modelos de ejemplo [mensaje-whatsapp.js](../ejemplos/models/mensaje-whatsapp.js) y [conversacion-whatsapp.js](../ejemplos/models/conversacion-whatsapp.js) a `models/`. Incorporá el procesamiento de `notificacion.messages` y la gestión de fallos de entrega según el proyecto. Los modelos incluyen los campos que usa el servicio para registrar estados y campos básicos para el contenido y el contacto; adaptalos al flujo de cada proyecto. Como el webhook confirma la recepción antes de terminar el procesamiento, los fallos posteriores quedan en los logs de la aplicación.

### Utilidades

[Ver utils.js](../ejemplos/services/utils.js)

| Función | Propósito |
| --- | --- |
| `encryptString` | Cifra texto y puede añadir una marca al final. |
| `decryptString` | Descifra texto generado por `encryptString`. |
| `getPasswordHash` | Genera un hash de contraseña con bcrypt. |
| `comparePasswordHash` | Comprueba una contraseña contra su hash. |
| `getUUID` | Genera un identificador con formato UUID v4. |
| `getShortToken` | Calcula un token de ocho caracteres a partir de un identificador. |
| `getRandomString` | Genera una cadena aleatoria de letras mayúsculas o números. |
| `simplifyString` | Quita tildes, pasa a minúsculas y puede reemplazar espacios por guiones. |
| `validateString` | Valida email, contraseña, UUID, IPv4 u ObjectId, con mínimo y máximo de longitud opcionales. |
| `encryptFile` | Empaqueta un archivo con contraseña mediante 7-Zip. |
| `downloadFile` | Descarga un archivo y lo guarda en una ruta local. |
| `api` | Hace peticiones GET o POST y lee la respuesta JSON. |
| `safeString` | Limpia caracteres y limita la longitud del texto. |
| `safeNombreEmprendimiento` | Limpia caracteres en nombres de emprendimientos. |
| `getFilesInfo` | Consulta los metadatos de las entradas de una carpeta. |
| `decimals` | Redondea un número a la cantidad indicada de decimales. |
| `splitAmountByPercentage` | Calcula la base o el importe del porcentaje incluido en un monto. |
| `reverserPercent` | Devuelve la base y el importe del porcentaje incluido. |
| `arrayToObject` | Indexa los elementos de un array por un campo. |
| `getNumber` | Convierte a número, lo limita entre `min` y `max`, o devuelve `def` si no es válido. |
| `getBoolean` | Devuelve `true` para `true`, `1`, `"true"` o `"1"`, y `false` para los demás valores. |
| `formatearFecha` | Formatea una fecha en horario local. |
| `diferenciaDias` | Calcula la diferencia en días calendario. |

`getNumber(valor, def, min, max)` usa por defecto `null` para valores inválidos y límites de -99.999.999 a 99.999.999.

`validateString(valor, tipo, min, max)` usa un máximo de 64 caracteres por defecto y un mínimo de 8 para contraseñas. Los límites pueden ajustarse por llamada. Para bcrypt, la contraseña admite hasta 72 bytes UTF-8.

## Frontend

Usá nombres en minúsculas separados por guiones para los archivos propios de `public/resources/`. Consultá [recursos de frontend](./recursos-frontend.md) al implementar o modificar una pantalla y aplicá las herramientas que correspondan a lo que se pide. Revisá las dependencias y observaciones de cada recurso y adaptalo cuando haga falta; si ya existe en el proyecto, reutilizalo.

Muchos recursos de frontend usan bibliotecas que ya están copiadas en `public/resources/cdns/`. Revisá y cargá las dependencias que necesite cada recurso.

En las subidas de imágenes desde el navegador, usá siempre browser-image-compression para prepararlas antes del envío. Reutilizá `utils.uploadImage()` para una subida por POST o aplicá la biblioteca antes de enviar la imagen a una URL prefirmada. Conservá la validación de tipo y tamaño del lado servidor. Ver [subida de imágenes](./recursos-frontend.md#subida-de-imágenes).

Antes de crear estilos de uso general, revisá los ejemplos de `public/css/`: incluyen utilidades y colores de redes sociales en `boilerplate.css`, interruptores para checkboxes en `toggle.css`, degradados, fondos animados y marquees. Sus clases y ejemplos de uso están en [recursos de frontend](./recursos-frontend.md).

Las copias locales incluyen Bootstrap 5.3.9 y AdminLTE 4.10.5, con el número de versión en el nombre de sus carpetas. Algunos recursos todavía pueden requerir adaptación desde Bootstrap 4 o AdminLTE 3, como se detalla en la documentación de frontend.

En las pantallas de dos columnas, mostrá ambas cuando haya espacio suficiente y, en la versión responsive, una a la vez con dos botones al pie para alternar entre ellas. Usá nombres acordes al contenido y conservá el estado al cambiar. Ver [pantallas de dos columnas](./recursos-frontend.md#pantallas-de-dos-columnas).

Para importes, pesos u otras cantidades que puedan ser grandes, aplicá la máscara numérica de `number-formatter.js` marcando el campo con `data-number-mask`. No la apliques indiscriminadamente a todos los campos numéricos: por ejemplo, una edad o una cantidad de meses no la necesitan. Consultá la documentación de frontend para las dependencias, la precisión y la lectura del valor.

Cuando se necesite solicitar o cargar datos mediante una interfaz que no está visible en la pantalla, usá `Modal` de `modal.js`. Al final de la página incluí un `div` oculto con `id="modales"`; dentro colocá un `div` con un ID descriptivo para cada contenido de modal, sin usar etiquetas `template`. Pasá el HTML del `div` correspondiente a `body` al llamar a `modal.show`. Consultá el ejemplo y las observaciones en [recursos de frontend](./recursos-frontend.md).

Para una pantalla de alta, baja y modificación de datos, considerá `SimpleCRUD` y, cuando sea una opción adecuada, consultame si prefiero utilizarlo. Para pantallas táctiles, considerá `PosKeyboard`.

## Rutas y middleware

Guardá y consultá los datos de la sesión de la aplicación dentro de `req.session.data`, como el usuario, los permisos y el tenant.

1. Creá `router` con `express.Router()` al nivel del archivo. Importá el controlador de la entidad y los middlewares del proyecto.
2. Declará cada endpoint directamente sobre `router` con su método HTTP y su ruta. Pasá los middlewares que correspondan en el orden del ejemplo. Primero van la sesión y los permisos, después el límite de solicitudes y, para rutas de subida, el middleware de archivos. Pasá la función del controlador como último argumento.
3. Exportá la instancia con `module.exports = router`.

Usá los permisos, límites y formatos de respuesta acordados para cada endpoint. Si alguno queda por definir o el proyecto requiere una variante del patrón, planteámelo antes de incorporarlo.

```js
const express = require("express");
const router = express.Router();

const productos = require("../controllers/productos.js");
const { verificarPermisos } = require("../middlewares/permisos.js");
const { createLimit } = require("../middlewares/rate-limit.js");

router.get("/productos",
    verificarPermisos({ login: true, permiso: "menu.productos", responseType: "html" }),
    createLimit(10, 1),
    productos.vista
);

module.exports = router;
```

El ejemplo usa el permiso y el límite de la vista de productos. Estas son las rutas del ejemplo de gestión de productos.

| Método | Ruta | Acción del controlador |
| --- | --- | --- |
| `GET` | `/productos` | `vista` |
| `GET` | `/productos/listado` | `listado` |
| `POST` | `/productos/nuevo` | `nuevo` |
| `PUT` | `/productos/modificar/:productoId` | `modificar` |
| `DELETE` | `/productos/eliminar/:productoId` | `eliminar` |

### Ejemplo de ABM de clientes

El ejemplo conecta las rutas de listado, alta, modificación y baja lógica con el controlador de `Cliente`. [Rutas de clientes](../ejemplos/routes/clientes.js), [controlador de clientes](../ejemplos/controllers/clientes.js), [modelo de clientes](../ejemplos/models/clientes.js)

Al incorporarlo a un proyecto, montá el router en la raíz después del middleware que procesa el cuerpo JSON. El controlador importa el modelo `Cliente` directamente. Las rutas usan `verificarPermisos` de `permisos.js` y `createLimit` de `rate-limit.js`. En el ejemplo, `menu.clientes` habilita las cuatro operaciones.

## Prácticas pendientes de documentar

- Cómo se revisan y prueban los cambios antes de integrarlos.
- Cómo se hace el despliegue de cada proyecto y cómo se gestionan los ambientes.
