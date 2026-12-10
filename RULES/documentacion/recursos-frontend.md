# Recursos de frontend

Este documento y la [guía de trabajo y recursos de backend](./recursos-backend.md) forman una sola guía de trabajo. Leé ambos al comenzar un proyecto y consultá esta documentación al implementar o modificar funcionalidades de frontend. Identificá y aplicá los recursos y convenciones adecuados a la tarea, aunque el usuario no los mencione por nombre. Los archivos de `ejemplos/public/` son puntos de partida para incorporar y adaptar según el proyecto.

Muchos de estos recursos utilizan bibliotecas que ya tienen una copia local en `ejemplos/public/resources/cdns/`. Antes de incorporar un recurso a un proyecto, revisá sus dependencias y cargá las bibliotecas necesarias en la página, en el orden correspondiente. Por ejemplo, `utils.js` usa jQuery y algunas de sus funciones necesitan QRCode, JsBarcode o FileSaver; `modal.js` usa jQuery y Bootstrap; `menu.js` usa jQuery y SweetAlert2.

## Formato del HTML

Al escribir HTML, separá los elementos estructurales en líneas distintas e indentalos según su anidación. Por ejemplo, una tarjeta, su encabezado y su cuerpo deben quedar en líneas separadas, con sus etiquetas de cierre alineadas con las de apertura. Aplicá el mismo criterio al HTML dentro de plantillas EJS o cadenas de JavaScript.

Podés mantener un elemento y su contenido breve en una sola línea cuando formen una unidad visual, incluso si ese contenido incluye un elemento interno como un `span` o un `button`. Usá saltos de línea cuando el contenido o la estructura sean más extensos y resulte más claro separarlos.

```html
<div class="card">
    <div class="card-header">
        <h2>Cliente</h2>
    </div>
    <div class="card-body">
        <p>Estado: <span>Activo</span></p>
        <p>¿Necesitás ayuda? <button type="button">Consultar</button></p>
    </div>
</div>
```

## Parciales EJS

Guardá los fragmentos EJS compartidos en `public/views/partials/`. Agrupá arriba de cada EJS los datos que se le pasan y los valores editables, como rutas, imágenes y opciones. Referenciá esas variables desde el HTML. El `main.js` de ejemplo configura `public/views/` como raíz de las vistas. [Parciales de ejemplo](../ejemplos/public/views/partials/)

| Parcial | Uso |
| --- | --- |
| `meta-tags.ejs` | Genera las etiquetas Open Graph para compartir la página. Recibe `titulo`, `descripcion`, `urlCanonica` e `imagenSocial` como valores separados. |
| `styles.ejs` | Carga el CSS local de AdminLTE 4, que incluye los estilos de Bootstrap, y los CSS compartidos. |
| `scripts.ejs` | Carga Bootstrap 5, AdminLTE 4, jQuery, IMask, Dexie, browser-image-compression y los recursos compartidos desde rutas locales. Dexie queda disponible para el esquema IndexedDB de cada proyecto. |
| `dashboard.ejs` | Declara `charset`, `viewport` y `title` en su propio `<head>`. Compone la cabecera, el menú y la cortina, incluye la vista de contenido e inicializa los recursos compartidos. |

Elegí en el servidor qué vista incluir. Desde una ruta de Express, el objeto para renderizar el dashboard puede verse así.

```js
res.render("partials/dashboard", {
    title: "Clientes",
    page: "../pages/clientes.ejs",
    meta: { descripcion: "Administración de clientes" },
    dashboard: {
        rutaPanel: "/dashboard/inicio",
        nombreSistema: "Mi sistema",
        scriptPagina: "/js/clientes.js",
    },
});
```

`title` y `page` son obligatorios. Creá la vista y el JS de página que indiques. Al inicio de `dashboard.ejs` están los valores editables del menú, los logos chico y grande y los destinos de la cortina. Los atributos visuales del menú pueden ayudar a mostrar u ocultar opciones. Aplicá los permisos en las rutas del servidor.

El banner superior arranca oculto. Cuando el frontend tenga un aviso para mostrar, escribí su contenido en `#ejemplo-banner-superior` y quitale `d-none`. El contenedor lo muestra desde el ancho `lg`.

Si el proyecto sirve `/primordial` como JSON, habilitá `dashboard.cargarPrimordial`. El JS de página puede consultar `await dashboardListo` para esperar la inicialización y comprobar si terminó correctamente. Desde `views/pages/`, podés incluir los metadatos en el `<head>` con `include("../partials/meta-tags.ejs", { titulo, descripcion, urlCanonica, imagenSocial })`.

## Pantallas de dos columnas

Cuando una pantalla tenga dos columnas, mostralas juntas si hay espacio suficiente. En la versión responsive, mostrá una columna a la vez y agregá al pie de la pantalla dos botones para alternar entre ellas. Los botones deben nombrar el contenido de cada columna y señalar cuál está visible; cambiar de columna debe conservar los datos ingresados y la selección de la pantalla. Organizá el contenido para que los botones no lo tapen.

Por ejemplo, una pantalla de clientes puede tener los botones «Listado» y «Datos»; una pantalla de ventas, «Productos» y «Venta». Adaptá los nombres y la disposición al contenido de cada caso, y mantené los controles accesibles con teclado y con su estado activo identificado.

## Estilos de `public/css/`

Los archivos de [`ejemplos/public/css/`](../ejemplos/public/css/) ofrecen estilos reutilizables para las páginas. Incorporá los que necesite el proyecto y adaptalos a su diseño.

| Archivo | Uso |
| --- | --- |
| `toggle.css` | Convierte checkboxes en interruptores; permite elegir tamaño y color. Se detalla más abajo. |
| `boilerplate.css` | Utilidades generales, colores de redes sociales y estilos para funciones de menú y tablas. |
| `circles.css` | Animación de figuras que ascienden, giran y se vuelven circulares. |
| `cubes.css` | Animación de cubos que giran y crecen sobre un fondo. |
| `degradados.css` | Clases de fondos con degradados de distintos colores. |
| `marquee.css` | Carrusel horizontal animado, principalmente pensado para imágenes, con opción de invertir la dirección. |
| `marquee2.css` | Tira horizontal de elementos con una copia para repetir el contenido. |
| `paginas-sistema.css` | Estilos compartidos por las páginas 403, 404 y resultado de Mercado Pago. Incluye una importación de fuentes de Google. |

### Toggle: checkbox como interruptor

[`toggle.css`](../ejemplos/public/css/toggle.css) permite mostrar un checkbox como interruptor sin JavaScript. Se sigue utilizando el estado nativo `checked` del checkbox y puede asociarse a un texto mediante `label`:

```html
<link rel="stylesheet" href="/css/toggle.css">

<label>
    <input type="checkbox" name="notificaciones" class="toggle" checked>
    Recibir notificaciones
</label>
```

Sin clases adicionales usa el tamaño normal y el color verde original cuando está activo. Los tamaños `toggle-sm` y `toggle-lg` son opcionales; sin ellos se usa el tamaño normal. El color activo puede elegirse con `toggle-primary`, `toggle-secondary`, `toggle-success`, `toggle-danger`, `toggle-warning`, `toggle-info`, `toggle-light` o `toggle-dark`. Usan las variables de Bootstrap 5 si están disponibles y colores equivalentes como alternativa, por lo que no es necesario cargar Bootstrap.

```html
<label><input type="checkbox" class="toggle toggle-sm toggle-primary"> Pequeño azul</label>
<label><input type="checkbox" class="toggle toggle-lg toggle-warning" checked> Grande amarillo</label>
<label><input type="checkbox" class="toggle toggle-danger" disabled> Deshabilitado</label>
```

La clase existente `toggle-discontinuo` conserva el margen cero y el color rojo cuando está activo. Se puede combinar con un tamaño o una clase de color; si se indica otro color, prevalece ese color. El control muestra el foco al navegar con teclado y atenúa el estado `disabled`. Para leerlo o cambiarlo desde JavaScript, usá la propiedad nativa `checked` y el evento `change`:

```js
const interruptor = document.querySelector("[name='notificaciones']");
interruptor.addEventListener("change", () => {
    console.log(interruptor.checked);
});
```

### Utilidades y colores sociales

[`boilerplate.css`](../ejemplos/public/css/boilerplate.css) define `--color-whatsapp: #25d366`, `--color-facebook: #3b5998` y `--color-youtube: #c4302b`, disponibles como variables CSS. También incluye `.bg-instagram` para un fondo degradado, `.bg-glass` para un efecto translúcido, `.cp` para el cursor de mano, `.line-through` / `.tachado` y utilidades de desbordamiento.

```css
.icono-whatsapp { color: var(--color-whatsapp); }
.icono-facebook { color: var(--color-facebook); }
.icono-youtube { color: var(--color-youtube); }
```

El archivo incluye además estilos vinculados a `menu.js`, encabezados de tabla, modo oscuro, planes y elementos con IDs concretos. Al copiarlo, revisá qué reglas necesita el proyecto.

### Fondos animados

Para usar [`circles.css`](../ejemplos/public/css/circles.css), ubicá el área dentro de un contenedor posicionado y agregá diez elementos de lista para las variantes de tamaño y movimiento definidas:

```html
<section style="position: relative; min-height: 300px;">
    <div class="circles-area" aria-hidden="true">
        <ul class="circles">
            <li></li>
            <li></li>
            <li></li>
            <li></li>
            <li></li>
            <li></li>
            <li></li>
            <li></li>
            <li></li>
            <li></li>
        </ul>
    </div>
</section>
```

Para [`cubes.css`](../ejemplos/public/css/cubes.css), el contenedor usa `height: 100vh` y el color `--mateflix`; definí esa variable en el proyecto. Sus seis elementos tienen posiciones y demoras diferentes:

```html
<div class="cubes-container" style="--mateflix: #173c31;" aria-hidden="true">
    <div class="cube"></div>
    <div class="cube"></div>
    <div class="cube"></div>
    <div class="cube"></div>
    <div class="cube"></div>
    <div class="cube"></div>
</div>
```

Ambas animaciones son decorativas; agregá el contenido visible de la página por separado. Ajustá dimensiones, colores y comportamiento de movimiento según el proyecto.

### Degradados

[`degradados.css`](../ejemplos/public/css/degradados.css) define estas clases de fondo: `degrade-vital-ocean`, `degrade-kale-salad`, `degrade-disco-club`, `degrade-shady-lane`, `degrade-retro-wagon`, `degrade-fresco-crush`, `degrade-cucumber-water`, `degrade-sea-salt`, `degrade-par-four`, `degrade-ooey-gooey`, `degrade-bloody-mimosa`, `degrade-lovely-lilly`, `degrade-aqua-spray`, `degrade-mello-yellow` y `degrade-dusty-cactus`.

```html
<section class="degrade-vital-ocean">Contenido</section>
```

### Marquees

[`marquee.css`](../ejemplos/public/css/marquee.css) usa `.marquee-wrapper`, `.marquee` y grupos `.marquee-group`. Duplicá el grupo para que el contenido continúe durante el desplazamiento; `.marquee-reverse` invierte la dirección:

```html
<div class="marquee-wrapper">
    <div class="marquee">
        <div class="marquee-group"><img src="/img/uno.jpg" alt="Imagen uno"></div>
        <div class="marquee-group" aria-hidden="true"><img src="/img/uno.jpg" alt=""></div>
    </div>
</div>
```

La declaración del degradado en `.marquee-wrapper::before` usa `background-color` con `linear-gradient`, que no es un valor válido para esa propiedad; por eso ese degradado no se muestra actualmente.

[`marquee2.css`](../ejemplos/public/css/marquee2.css) usa `.marquee2-container`, `.marquee2-content` y `.marquee2-item`. Una segunda copia con la clase `clone` continúa la tira:

```html
<div class="marquee2-container">
    <div class="marquee2-content"><span class="marquee2-item">Novedades</span></div>
    <div class="marquee2-content clone" aria-hidden="true"><span class="marquee2-item">Novedades</span></div>
</div>
```

El bloque de pausa al pasar el cursor está comentado, por lo que `marquee2` no se detiene al colocar el puntero encima.

## JsonViewer

[`JsonViewer`](../ejemplos/public/resources/cdns/json-viewer/script.js) muestra objetos o arrays JSON como un árbol que se puede expandir y contraer. Ya está disponible en `cdns/json-viewer/` para reutilizarlo y adaptarlo cuando corresponda. Usa JavaScript y CSS propios; no requiere jQuery.

```html
<link rel="stylesheet" href="/resources/cdns/json-viewer/style.css">
<div id="visor-json"></div>
<script src="/resources/cdns/json-viewer/script.js"></script>
<script>
    const datos = {
        nombre: "Ana",
        configuracion: { activa: true },
        pedidos: [{ numero: 1 }],
    };

    new JsonViewer({
        container: document.getElementById("visor-json"),
        data: datos,
        theme: "light",
        expand: true,
    });
</script>
```

`container` debe ser un elemento del DOM. `data` puede ser un objeto, un array o una cadena JSON válida que represente uno de ellos; `theme` acepta `"light"` o `"dark"`, y `expand` indica si los nodos comienzan abiertos. Si se omiten, el tema es claro y los nodos comienzan cerrados. Para mostrar otros datos en el mismo contenedor, vacialo antes de crear otra instancia, por ejemplo con `container.replaceChildren()`. El visor reemplaza las clases CSS del contenedor.

La implementación actual falla si un array contiene `null`; revisá o adaptá ese caso si los datos pueden incluirlo. También inserta los nombres de propiedades como HTML: si provienen de fuentes no confiables, deben tratarse antes de mostrarlos.

## Bootstrap y AdminLTE

Las copias locales están en `cdns/bootstrap-5.3.9/` y `cdns/adminlte-4.10.5/`. Bootstrap incluye `bootstrap.min.js` para usar con Popper 2.11.8 por separado y `bootstrap.bundle.min.js`, que ya incorpora Popper; cargá una sola de las dos opciones. El CSS de AdminLTE 4 incluye Bootstrap 5.

Estas versiones reemplazan Bootstrap 4 y AdminLTE 3. Al incorporarlas a un proyecto existente, hay que adaptar su estructura, clases y atributos a las nuevas versiones. `modal.js` y `menu.js` usan las nuevas versiones; otros recursos, como `impresor.js` y `simple-crud.js`, todavía contienen convenciones de las versiones anteriores y deben revisarse antes de usarlos con las nuevas bibliotecas. El tema `sweetalert2-theme-bootstrap-4` también corresponde a Bootstrap 4.

## modal.js

[`modal.js`](../ejemplos/public/resources/modal.js) define la clase `Modal` para mostrar diálogos, mensajes, preguntas, formularios y popovers. Requiere jQuery y Bootstrap 5; para los popovers usá el bundle de Bootstrap o cargá Popper antes del JavaScript de Bootstrap. Por ejemplo:

```html
<script src="/resources/cdns/jquery-3.7.1.min.js"></script>
<script src="/resources/cdns/bootstrap-5.3.9/js/bootstrap.bundle.min.js"></script>
<script src="/resources/modal.js"></script>
<script>
    const modal = new Modal();
</script>
```

La página también necesita el CSS de Bootstrap 5 o el de AdminLTE 4. El diálogo generado utiliza siempre el ID `modal`. Entre sus métodos están `show`, `hide`, `message`, `yesno`, `prompt`, `promptSelect` y `addPopover`.

### Contenidos de los modales

Cuando se necesite pedir o cargar datos en una interfaz que no está visible en la pantalla, usá `Modal`. Al final de la página guardá los contenidos en un `div` oculto con `id="modales"`; cada hijo es un `div` con un ID descriptivo y los elementos necesarios para ese modal:

```html
<div id="modales" style="display: none;">
    <div id="modal-iniciar-sesion">
        <label class="form-label">
            Email
            <input type="email" name="email" class="form-control">
        </label>
        <label class="form-label">
            Contraseña
            <input type="password" name="password" class="form-control">
        </label>
    </div>
</div>
```

Para abrirlo, pasá su contenido a `body`. Así se conserva el `div` oculto para volver a utilizarlo:

```js
modal.show({
    title: "Iniciar sesión",
    body: $("#modal-iniciar-sesion").html(),
    buttons: [
        { color: "secondary", text: "Cancelar", name: "dismiss" },
        { color: "primary", text: "Ingresar", name: "ingresar" },
    ],
    onShown: () => {
        modal.element.find("[name='ingresar']").on("click", () => {
            const email = modal.element.find("[name='email']").val();
            const password = modal.element.find("[name='password']").val();
            // Usar los datos en la acción de inicio de sesión del proyecto.
        });
    },
});
```

El botón con nombre `dismiss` cierra el modal. Los demás botones y el guardado o envío de los datos se conectan según la acción del proyecto.

| Método | Uso |
| --- | --- |
| `show({ title, body, size, buttons, onShow, onShown, onHide, onHidden })` | Muestra contenido y botones; los callbacks corresponden a la apertura y el cierre. |
| `hide(esperar, callback)` / `close(esperar, callback)` | Cierra el modal; con `esperar = true`, la promesa se resuelve al terminar el cierre. |
| `message(text)` | Muestra un mensaje con un botón para aceptar. |
| `yesno(text, focusOn)` | Devuelve `true`, `false` o `null` según la respuesta o el cierre. |
| `prompt({ label, value, type, small, onKeydownCallback, onKeyupCallback })` | Solicita un valor y devuelve el texto ingresado o `null` al cancelar. |
| `promptSelect({ title, ar, textProp, rowTemplate, filter, filterFn, itemsToShow, showIndex })` | Permite seleccionar un elemento, con filtro y selección por teclas numéricas opcionales. |
| `waiting(text, waitingFunction)` | Muestra un indicador; si recibe una función asíncrona, espera su finalización y cierra el modal. |
| `waiting2(status, text)` | Muestra o quita un indicador superpuesto dentro del modal abierto. |
| `addPopover({ querySelector, type, message, label, inputType, value })` | Abre un popover de mensaje, pregunta o entrada sobre un elemento del modal. |
| `setAnimation(status)` | Activa o desactiva la animación de apertura y cierre. |

### Observaciones de la revisión

- La promesa de `hide()` y `close()` no se resuelve si se omite el argumento `true`. Con `true` sí se resuelve, pero la referencia interna queda guardada y al volver a abrir aparece un mensaje de error en la consola.
- Si la función asíncrona pasada a `waiting` rechaza, el método no maneja el error ni cierra el modal por sí solo.

## Impresión

La intención es usar [`impresor.js`](../ejemplos/public/resources/impresor.js) como punto de entrada común: cargar una plantilla HTML en un `iframe`, completarla e imprimirla sin abrir una pestaña nueva. En Electron, si la configuración indica una ticketera ESC/POS, debería derivar la impresión a un trabajo estructurado para esa impresora. [`job-printer-front.js`](../ejemplos/public/resources/job-printer-front.js) define ese formato de trabajo para enviarlo a Electron.

Actualmente esa derivación a la ticketera todavía no está implementada en `Impresor`: fuera de la estrategia de vista previa envía el HTML a `electronAPI.printHTML`. La implementación de Electron y del servicio local de impresión tampoco está incluida en estos ejemplos.

### impresor.js

La clase `Impresor` requiere jQuery. Su método `print` carga una plantilla HTML en un `iframe`, permite completarla con `prePrint`, ajusta algunos fondos y luego abre la impresión del navegador o envía el HTML mediante `window.electronAPI`. La plantilla debe estar disponible en el proyecto y ser accesible desde la página; el `main.js` de ejemplo publica `public/views/printables/` bajo `/printables`.

```js
const impresor = new Impresor();

const resultado = await impresor.print({
    template: "/printables/ticket.html",
    prePrint: async ($documento, ventana) => {
        $documento.find("[name='cliente']").text("Cliente de ejemplo");
    },
});

if (!resultado.ok) {
    console.error(resultado.error);
}
```

El proyecto debe crear la plantilla `ticket.html` y sus campos. `prePrint` recibe el documento del `iframe` como objeto jQuery y su ventana; `wait` permite cambiar la espera posterior a esa función y usa 200 ms por defecto.

| Método | Uso |
| --- | --- |
| `print({ template, prePrint, wait })` | Prepara e intenta imprimir la plantilla. Devuelve `{ ok: true }` o `{ ok: false, error }`. |
| `pingPosPrinter()` | Consulta `/ping` en `http://localhost:9005` y devuelve si respondió `pong`. |
| `printPosPrinter(lines)` | Envía `lines` como JSON a `/print` del servicio local; devuelve la respuesta o `false` ante un error. |
| `Impresor.modalConfiguracionElectron()` | Abre un modal para seleccionar y configurar impresora y papel cuando existe la integración con Electron. |
| `Impresor.usaImpresoraElectron()` | Indica si la API informa que se está ejecutando en Electron. |
| `showIframe()` | Intenta mostrar el `iframe` de impresión para inspeccionarlo. |
| `prepararDocumentoNavegador()` / `setBackgrounds($documento)` | Preparan una copia HTML para el navegador / fuerzan colores de fondo en algunas clases. |

La impresión HTML en Electron requiere que el proyecto implemente los métodos correspondientes de `electronAPI`, como `getConfig`, `printHTML` y `htmlToPdf`; el modal de configuración también utiliza `printersList`, `configurarImpresora` y `gotoConfiguracion`, además de las instancias globales `modal` y `menu`. El servicio de `localhost:9005` es independiente y se usa solo al llamar explícitamente a `pingPosPrinter` o `printPosPrinter`.

#### Observaciones de la revisión

- `print()` no consulta si la estrategia configurada es `ticketera` ni genera un trabajo ESC/POS. Para cumplir el flujo de impresión directa falta definir y conectar la conversión del contenido de la plantilla con `electronAPI.printJob`.
- La rama que envía el documento al navegador desde Electron no se alcanza con la implementación actual: dentro de Electron, `usaImpresoraElectron()` siempre devuelve `true`. El archivo deja comentada una opción para limitarlo a determinadas rutas.
- Con `debug = true`, el constructor llama a `showIframe()` antes de que `print()` cree el `iframe`; además, `print()` lo vuelve a crear oculto. Por eso el modo de inspección no queda activado por sí solo.
- El modal de configuración y los fondos forzados conservan clases y colores de Bootstrap 4, además de textos y supuestos propios de Mateflix y Windows. Requieren adaptación al proyecto y a Bootstrap 5.
- `setBackgrounds` reemplaza por completo el atributo `style` de los elementos coincidentes, por lo que puede descartar otros estilos en línea de la plantilla.
- En el navegador, `{ ok: true }` indica que se llamó a `window.print()`, no que el usuario haya confirmado o que la impresora haya producido el documento. La integración real también depende del entorno y de la plantilla.

### job-printer-front.js

La clase `PrintJob` construye un array de instrucciones para una ticketera. No genera ni envía por sí sola comandos ESC/POS: `print()` entrega el trabajo a `window.electronAPI.printJob`, que debe estar implementado en Electron y saber procesar cada tipo de instrucción.

```js
const trabajo = new PrintJob({ paper: 58 });
trabajo.addLine({ text: "Mi comercio", bold: true, align: "center" });
trabajo.addSeparator();
trabajo.addTable(
    [{ nombre: "Producto", cantidad: 2, subtotal: 1000 }],
    [
        { key: "nombre", width: 18, align: "left" },
        { key: "cantidad", width: 4, align: "right" },
        { key: "subtotal", width: 10, align: "right" },
    ]
);
trabajo.addLine({ text: "TOTAL: $1000", bold: true, align: "right" });
trabajo.addCut();
await trabajo.print();
```

`paper` es numérico: usa 32 caracteres por línea con `58` y 48 con `80`. El proyecto de Electron debe interpretar las líneas, tablas, saltos, separadores, imágenes y cortes según la impresora. `addTable` envía los datos y la estructura de columnas; no convierte la tabla en texto por sí mismo.

| Método | Uso |
| --- | --- |
| `addLine({ text, bold, align })` | Agrega una línea de texto con alineación y negrita opcionales. |
| `addTable(items, structure)` | Agrega filas y definición de columnas (`key`, `width`, `align`). |
| `addNewLine(lines)` / `addSeparator(char)` / `addCut()` | Agregan saltos, un separador o una instrucción de corte. |
| `preloadImages(url)` / `addImage({ path, align })` | Procesan una imagen y la agregan al trabajo; la URL debe precargarse antes de usarla. |
| `pad(text, length, align)` / `formatColumns(structure, data)` | Ayudan a ajustar texto a un ancho y construir una línea de columnas. |
| `print()` | Envía `job` y `charsPerLine` a `electronAPI.printJob`. |
| `test(versionName)` | Agrega un ticket de ejemplo, intenta cargar un ícono del proyecto y lo envía a imprimir. |

#### Observaciones de la revisión

- `printerName` se recibe en el constructor, pero no se envía a Electron. La impresora de destino depende de la implementación del otro lado.
- Si falla la carga o el procesamiento de una imagen, se registra el error, pero se guarda `undefined` en la caché. `addImage` puede entonces agregar una imagen inválida y una nueva precarga de esa URL no vuelve a intentarlo.
- La imagen se limita a 200 × 100 píxeles y se procesa en blanco y negro. La carga requiere `fetch`, `createImageBitmap` y `canvas`; si la imagen viene de otro origen, ese origen debe permitir el acceso necesario.
- Las instrucciones se acumulan en `job`: llamar `print()` no lo vacía. Para un ticket independiente, creá otra instancia o limpiá el trabajo antes de volver a usarla.
- Fuera de Electron, `print()` solo muestra un aviso en la consola y no imprime. El método `test()` depende de un ícono con un nombre y ruta propios del proyecto.

## number-formatter.js

[`number-formatter.js`](../ejemplos/public/resources/number-formatter.js) define `NumberFormatter` para mostrar separadores de miles en los inputs numéricos que se marquen explícitamente. Usa jQuery, la clase `Utils` y la copia local de IMask 7.6.1 en `resources/cdns/imask.min.js`. Inicializá `utils` y `numberFormatter` antes de crear `Menu`, que activa o desactiva la máscara según la preferencia guardada.

Usá `data-number-mask` para importes, pesos u otras cantidades que puedan llegar a ser grandes. No lo agregues indiscriminadamente a todos los números: campos como edad o cantidad de meses conservan el input numérico común. El atributo `step` determina los decimales; también puede indicarse `data-mask-scale` explícitamente.

```html
<label>Importe <input type="number" name="importe" step="0.01" data-number-mask></label>
<label>Edad <input type="number" name="edad" step="1"></label>
```

Cuando la preferencia está activada, el importe se muestra con puntos de miles y coma decimal; el valor numérico sigue disponible mediante `numberFormatter.getValue(elemento, false)` o, en campos enmascarados, con `$(elemento).val()`. `numberFormatter.setValue(elemento, valor)` asigna un valor numérico con o sin máscara. Si se envía un formulario HTML directamente, obtené el valor numérico antes de enviarlo: el texto visible del input enmascarado contiene separadores.

`setEnabled(true)` aplica la máscara a los campos marcados existentes y a los que se agreguen después; `setEnabled(false)` la quita y restaura su tipo numérico. El formateador se apoya en una instancia global `utils`; `getValue(elemento)` redondea según la escala, mientras que con `false` devuelve el número sin redondear o una cadena vacía si el campo está vacío.

## menu.js

[`menu.js`](../ejemplos/public/resources/menu.js) define la clase `Menu` para administrar preferencias de interfaz y funciones comunes del menú. Requiere jQuery, Bootstrap 5, las instancias globales `modal` y `numberFormatter`, y SweetAlert2 para las notificaciones. Para el menú lateral izquierdo también necesita el JavaScript de AdminLTE 4. Para el aspecto de los controles de preferencias cargá `toggle.css`; para mayúsculas de tablas y encabezados fijos, cargá `boilerplate.css`.

El botón `#btn-preferencias` abre el contenido de `#modales > #modal-preferencias` en [dashboard.ejs](../ejemplos/public/views/partials/dashboard.ejs). `menu.js` conecta los controles y guarda los cambios inmediatamente en `localStorage`.

| Preferencia | Estado inicial y efecto |
| --- | --- |
| Animaciones | Desactivadas por defecto; activa o desactiva la animación de los modales. |
| Sonidos | Activados por defecto; permite que `playSound` reproduzca audios. |
| Tablas en mayúsculas | Desactivado por defecto; aplica o quita la clase `table-uppercase` del `body`. |
| Separadores numéricos | Desactivados por defecto; activa o quita la máscara de los inputs marcados con `data-number-mask`. |
| Modo oscuro | Desactivado por defecto; aplica `data-bs-theme` en el elemento `html`. |
| Encabezados | Normal por defecto; también puede elegirse fijo. |
| Posición de modales | Centrado por defecto; se puede elegir arriba. |

Para reproducir sonidos, la página debe tener un elemento `audio` con `id="audioPlayer"` y elementos `source` con `data-audio` igual al nombre solicitado; los archivos de ejemplo están en `resources/audios/`.

Si incorporás `Menu` por separado, copiá el botón y el contenido de preferencias del dashboard e inicializá `Utils`, `NumberFormatter` y `Modal` antes de `Menu`.

```html
<link rel="stylesheet" href="/css/toggle.css">
<link rel="stylesheet" href="/css/boilerplate.css">
<button type="button" id="btn-preferencias">Preferencias</button>

<script src="/resources/cdns/jquery-3.7.1.min.js"></script>
<script src="/resources/cdns/bootstrap-5.3.9/js/bootstrap.bundle.min.js"></script>
<script src="/resources/cdns/adminlte-4.10.5/js/adminlte.min.js"></script>
<script src="/resources/cdns/sweetalert2/sweetalert2.all.min.js"></script>
<script src="/resources/cdns/imask.min.js"></script>
<script src="/resources/utils.js"></script>
<script src="/resources/number-formatter.js"></script>
<script src="/resources/modal.js"></script>
<script src="/resources/menu.js"></script>
<script>
    let utils;
    let numberFormatter;
    let modal;
    let menu;
    $(function () {
        utils = new Utils();
        numberFormatter = new NumberFormatter();
        modal = new Modal();
        menu = new Menu();
    });
</script>
```

La página también necesita el CSS de Bootstrap o AdminLTE. El proyecto debe incorporar únicamente los elementos de menú y dependencias que utilice.

| Método | Uso |
| --- | --- |
| `modalPreferencias()` | Abre el modal de preferencias y conecta sus controles al estado guardado. |
| `setAnimations`, `setSounds`, `setUpperCase`, `setDarkMode`, `setMaskNumbers` | Activan o desactivan una preferencia con `true` o `false`; sin argumento invierten su estado. |
| `setTheadMode(valor)` | Cambia entre encabezados normales (`0`) y fijos (`1`); sin argumento alterna entre ambos. |
| `playSound(nombre, force)` | Reproduce una fuente del audio si los sonidos están habilitados, o si `force` es `true`. |
| `teclasRapidas(acciones)` | Crea un panel con acciones buscables; se abre o cierra al presionar y soltar Control sin combinarlo con otra tecla. |
| `toast({ level, title, message, time, sound })` | Muestra una notificación con SweetAlert2 y reproduce el sonido correspondiente si está habilitado. |
| `setPageName(title, name)` / `hideCortina(callback)` | Cambian el título de la página y el texto de `#pageName` / ocultan la cortina inicial y muestran el contenido. |
| `showLeftMenu(show)` / `showRightMenu(show)` | Muestran, ocultan o alternan el sidebar de AdminLTE 4 y el panel derecho de Bootstrap. |
| `setLeftMenuState(estado)` | Selecciona `"visible"` para el menú completo, `"reducido"` para mostrar solo íconos u `"oculto"` para esconder el sidebar. |
| `abrirEnNuevaVentana(url)` / `abrirEnNavegador(url)` | Abren una URL en otra ventana o pestaña; en Electron, `abrirEnNavegador` usa el puente si está disponible. |

El sidebar izquierdo debe usar `.app-sidebar`; ubicá el botón hamburguesa en `.app-header`, fuera del sidebar, con `data-lte-toggle="sidebar"`. Así permanece disponible cuando el menú está oculto. El estado reducido usa `boilerplate.css` y los íconos de los enlaces del menú:

```js
menu.setLeftMenuState("visible");  // Menú completo.
menu.setLeftMenuState("reducido"); // Solo íconos.
menu.setLeftMenuState("oculto");   // Solo queda el botón para abrirlo.
```

El botón hamburguesa de AdminLTE abre el menú completo cuando está oculto o reducido. Si se abre desde el estado reducido y se vuelve a cerrar con ese botón, regresa al modo de íconos. La función cambia el estado en la página actual; no guarda la elección entre reducido y oculto para futuras recargas. Para el panel derecho, agregá un `offcanvas` de Bootstrap con `id="menu-derecho"`, por ejemplo:

```html
<div class="app-wrapper">
    <header class="app-header">
        <button type="button" data-lte-toggle="sidebar" aria-label="Abrir o cerrar menú">☰</button>
        <button type="button" data-bs-toggle="offcanvas" data-bs-target="#menu-derecho">Menú derecho</button>
    </header>
    <aside class="app-sidebar">
        <div class="sidebar-wrapper">
            <nav>
                <ul class="nav sidebar-menu flex-column" data-lte-toggle="treeview">
                    <li class="nav-item">
                        <a class="nav-link" href="/clientes">
                            <i class="nav-icon fa-solid fa-users" aria-hidden="true"></i>
                            <p>Clientes</p>
                        </a>
                    </li>
                </ul>
            </nav>
        </div>
    </aside>
    <main class="app-main">Contenido de la página</main>
</div>

<div class="offcanvas offcanvas-end" id="menu-derecho" tabindex="-1" aria-labelledby="titulo-menu-derecho">
    <div class="offcanvas-header">
        <h2 class="offcanvas-title" id="titulo-menu-derecho">Menú derecho</h2>
        <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Cerrar"></button>
    </div>
    <div class="offcanvas-body">Contenido del menú derecho</div>
</div>
```

El ejemplo usa Font Awesome para el ícono; cargá su CSS o usá los íconos del proyecto. Los tooltips de `.app-header` usan `data-bs-toggle="tooltip"` y se inicializan mediante la API de Bootstrap 5.

El modo oscuro guarda la preferencia existente `darkMode`, controla `data-bs-theme` en `html` y desactiva el gestor de color de AdminLTE mediante `data-lte-color-mode="off"` para evitar que ambos se contradigan. Un elemento con su propio `data-bs-theme` conserva su modo específico.

## utils.js

[`utils.js`](../ejemplos/public/resources/utils.js) reúne funciones de uso general para compartir en todo el frontend del sistema, como formatear fechas, validar cadenas y subir archivos. Define la clase `Utils`, que se carga después de jQuery y se instancia con `const utils = new Utils()` para poner sus funciones a disposición de las pantallas que las necesiten. Su constructor usa jQuery para determinar si el ancho del documento es menor a 1024 píxeles y guarda el resultado en `isMobile`.

### Funciones disponibles

| Función | Uso |
| --- | --- |
| `isJquery(element)` | Indica si el elemento es una instancia de jQuery. |
| `sleep(ms)` y `wait(ms)` | Esperan la cantidad indicada de milisegundos. `sleep` usa 1000 ms por defecto. |
| `FD(object)` | Construye un `FormData` con las propiedades del objeto. |
| `decimals(str, dec)` | Convierte y redondea un número. Por defecto utiliza dos decimales. |
| `formatNumberWithSeparators(str, sdecimal, smiles)` | Formatea un número con separadores configurables. |
| `formatNumber(str, dec)` | Redondea y formatea un número con separadores. |
| `getUrlQuery()` | Devuelve un objeto con los parámetros de la URL. No decodifica los valores y reemplaza un valor vacío por el nombre del parámetro. Como alternativa nativa, ver `URLSearchParams` más abajo. |
| `copyToClipboard(val, contenedor)` | Copia texto usando la API del portapapeles o un campo temporal como alternativa. |
| `getUUID()` | Genera una cadena con formato UUID v4 usando `Math.random()`. |
| `getOptions({ ar, text, value, selected })` | Genera el HTML de las opciones de un selector a partir de un array. |
| `getRandomString(length, characters, numbers)` | Genera una cadena aleatoria de letras mayúsculas y/o números. |
| `simplifyString(str, noSpaces)` | Normaliza texto, quita tildes y símbolos, pasa a minúsculas y puede cambiar espacios por guiones. |
| `validateString(str, validator)` | Comprueba el formato de email, UUID, IPv4 u ObjectId (`"objectid"` u `"oid"`). Devuelve `null` para un validador desconocido. |
| `uploadFile(url, file, params, fieldName)` | Sube un archivo y parámetros adicionales mediante jQuery. Devuelve una promesa y usa `file` como nombre del campo por defecto. |
| `uploadImage({ file, maxKB, maxSide, url, onFinish, fieldName })` | Prepara una imagen con browser-image-compression y la sube por POST. |
| `uploadFileWithProgress({ url, file, onProgress, onFinish })` | Sube un archivo con `XMLHttpRequest` e informa progreso y resultado mediante callbacks. Considera exitosas las respuestas HTTP 200 y 201. |
| `uploadButton({ url, input, button, onFinish })` | Usa el archivo seleccionado en un input, deshabilita el botón y muestra el progreso de subida. |
| `saveFile(content, name, type)` | Descarga contenido mediante `Blob` y `saveAs` de FileSaver. |
| `ping(timeout)` | Consulta `/ping` con un timeout de 3000 ms por defecto. Devuelve `true` si recibe `pong` y `false` ante otra respuesta o un error. |
| `arrayToObject(ar, id)` | Indexa un array por una propiedad o por el resultado de una función. |
| `bindShowPasswordEvent(buttonElement, inputElement)` | Vincula el botón y el campo de contraseña para mostrar u ocultar el contenido. |
| `getQR({ text, size, color, background }, container, sleep)` | Genera un QR y devuelve el objeto de QRCode y el elemento de imagen. |
| `getBarcode(text, container)` | Genera una imagen de código de barras con el plugin de JsBarcode. |
| `scrollTo(element)` | Desplaza la página animadamente hasta el elemento. |
| `formatearFecha(valor, incluirHora, formatoIngles)` | Formatea una fecha en horario local. Por defecto devuelve `DD/MM/YYYY`; con `formatoIngles = true` devuelve `YYYY-MM-DD`. Si `incluirHora` es `true`, agrega `HH:mm`. Para una fecha inválida devuelve una cadena vacía. |
| `diferenciaDias(desde, hasta)` | Devuelve la diferencia en días calendario entre las fechas, usando `formatearFecha` en formato inglés. Es negativa si la fecha final es anterior y devuelve `NaN` si alguna fecha no es válida. |
| `splitAmountByPercentage(mount, percent, returnBase)` | Calcula la base o el importe porcentual contenido en un monto. |
| `reverserPercent(mount, percent)` | Devuelve la base y el importe porcentual contenido en un monto. |
| `getNumber(v, def)` | Convierte números y cadenas numéricas decimales a un número finito, o devuelve el valor predeterminado. |
| `getBoolean(v)` | Devuelve `true` para `true`, `1`, `"true"` o `"1"`; en los demás casos devuelve `false`. |
| `checkBarcodeScanner({ inputElement, event, interval, taps, callback })` | Acumula letras y números hasta recibir Enter y llama al callback si alcanza la longitud indicada. |
| `testBarcodeScanner(val)` | Simula teclas y Enter sobre `body` usando eventos `keyup`. |
| `debounce(func, wait, immediate)` | Devuelve una función que agrupa llamadas dentro de un intervalo. |
| `sendWhatsapp(telefono, texto)` | Abre una nueva pestaña de WhatsApp con el número y el texto indicados. |

### Subida de imágenes

Usá siempre browser-image-compression en los flujos de subida de imágenes desde el navegador. El parcial `scripts.ejs` ya carga la copia local de la biblioteca. [browser-image-compression 2.0.2](../ejemplos/public/resources/cdns/browser-image-compression-2.0.2.min.js)

Para un endpoint que recibe archivos por POST, usá `utils.uploadImage()`.

```js
utils.uploadImage({
    file: document.querySelector("#foto").files[0],
    maxKB: 500,
    maxSide: 1200,
    url: "/clientes/foto",
    onFinish: (error, respuesta)=>{
        if(error){
            console.error(error.message);
            return;
        }
        console.log(respuesta);
    },
});
```

`maxKB` limita el peso en KB de 1024 bytes y `maxSide` limita el mayor lado en píxeles, manteniendo la proporción. Pasá `null` u omití un límite para no aplicarlo. Si ambos están ausentes, se envía la imagen original. Si la biblioteca no logra el peso solicitado, el método informa el error antes de enviar el archivo. Con callback, comunica el resultado mediante `onFinish(error, respuesta)`. Sin callback, podés usar `await` y capturar el error.

El método manda un formulario multipart con el campo `archivo`, como espera el middleware Multer del ejemplo. Usá `fieldName` si la ruta espera otro nombre. Para subidas directas a R2 con URL prefirmada, prepará la imagen con la misma biblioteca antes de pedir la URL y usá el tamaño y el tipo del archivo resultante. La validación del servidor sigue correspondiendo a la ruta de subida.

### Alternativa nativa para la query

Para leer parámetros de la URL sin usar `getUrlQuery()`, se puede utilizar `URLSearchParams`:

```js
const params = new URLSearchParams(window.location.search);
const estado = params.get("estado");
const query = Object.fromEntries(params);
```

`get()` devuelve el primer valor asociado a la llave, o `null` si no existe. `Object.fromEntries()` devuelve un objeto y conserva el último valor cuando una llave se repite. Para obtener todos los valores de una llave, usá `params.getAll("llave")`. La API decodifica los parámetros y conserva los valores vacíos como cadenas vacías. [Documentación de URLSearchParams](https://developer.mozilla.org/es/docs/Web/API/URLSearchParams)

### Dependencias y observaciones

- jQuery debe estar cargado antes de crear `Utils`. Para `getQR` se necesita `QRCode`, para `getBarcode` el plugin de JsBarcode y para `saveFile` la función `saveAs` de FileSaver.
- Para las fechas se puede usar, por ejemplo, `utils.formatearFecha(fecha, true, false)` para `DD/MM/YYYY HH:mm` o `utils.formatearFecha(fecha, false, true)` para `YYYY-MM-DD`. Una fecha sin hora se interpreta como fecha local.
- `getUUID` y `getRandomString` usan `Math.random()`, por lo que no son adecuados para generar secretos o tokens de seguridad.
- `getOptions` inserta los valores directamente en HTML. Si se usan datos aportados por usuarios, deben escaparse antes de generar las opciones.
- En `getOptions`, al pasar una función en `text` sin indicar `value`, el valor de la opción se obtiene antes de ejecutar la función y puede quedar como `undefined`.
- `validateString` comprueba la forma de una IPv4, pero no restringe cada octeto a 255.
- `uploadButton` deshabilita el botón, pero no lo vuelve a habilitar al terminar. El proyecto debe hacerlo en `onFinish` si lo necesita.
- En `checkBarcodeScanner`, los valores por defecto del objeto no se aplican a propiedades omitidas cuando se pasa un objeto parcial. Además, el evento predeterminado es `keydown`, mientras que `testBarcodeScanner` emite `keyup`; para combinarlos hay que configurar el mismo evento y un objetivo que reciba las teclas.

## dropdown-searcher.js

[`dropdown-searcher.js`](../ejemplos/public/resources/dropdown-searcher.js) define `DropdownSearcher`, un selector con búsqueda que requiere jQuery y estilos de Bootstrap. Recibe un input como objeto jQuery y lo convierte en un campo de solo lectura sin cambiar su color de fondo ni el del texto. Al hacer clic en el campo se abre el buscador; al elegir un resultado, su etiqueta se escribe en el input y se llama al callback opcional con el objeto seleccionado.

```js
const selector = new DropdownSearcher({
    input: $("#cliente"),
    items: [{ id: 1, nombre: "Ana" }, { id: 2, nombre: "Luis" }],
    propId: "id",
    propLabel: "nombre",
    cb: cliente => console.log(cliente),
});
```

El contenedor del input debe permitir posicionar el buscador, por ejemplo con `position: relative`. `propLabel` también puede ser una función que recibe el objeto y su índice en los resultados. `fnSearch(items, palabra)` permite reemplazar el filtrado local. El buscador muestra hasta cinco resultados y admite flechas, Enter y Escape; `open()` y `close()` permiten abrirlo y cerrarlo por código. Las etiquetas se insertan como HTML, por lo que los datos no confiables deben escaparse antes de mostrarlos.

## table-selector.js

[`table-selector.js`](../ejemplos/public/resources/table-selector.js) define la clase `TableSelector` para seleccionar con el teclado un registro en el `tbody` de una tabla y ejecutar una acción mediante un callback. Requiere jQuery. Al crear una instancia se le pasa la tabla, un input opcional y un callback opcional:

```js
const selector = new TableSelector({
    tableElement: $("#tabla"),
    inputElement: $("#busqueda"),
    callback: (fila, confirmada) => {
        // fila es un objeto jQuery; confirmada es true al presionar Enter.
    },
});
```

Con el foco en el input, las flechas arriba y abajo mueven la selección y llaman al callback con `confirmada` en `false`. Enter llama al callback con `true` si el índice es mayor o igual a cero. La fila seleccionada recibe la clase `iselector`; su apariencia debe definirse en el CSS del proyecto.

| Función | Uso |
| --- | --- |
| `move("up")` / `move("down")` | Mueve la selección y vuelve al extremo opuesto al llegar al principio o al final. |
| `getSelectedRow()` | Devuelve la fila seleccionada como objeto jQuery, o `null` si no se seleccionó ninguna. |
| `clear()` | Quita la selección y la clase `iselector`. |

### Observaciones de la revisión

- La navegación se limita a las primeras diez filas del `tbody`. El conteo incluye filas ocultas.
- Si se actualiza la tabla y desaparece la fila seleccionada, el índice anterior permanece. Al presionar Enter, el callback puede recibir un objeto jQuery vacío como selección confirmada. Se puede llamar a `clear()` al reemplazar las filas.
- Crear otra instancia sobre el mismo input agrega otro manejador de teclado; la clase no incluye una función para desregistrarlo.

## simple-crud.js

[`simple-crud.js`](../ejemplos/public/resources/simple-crud.js) define la clase `SimpleCRUD`, que reúne funciones reutilizables para gestionar el alta, la baja y la modificación de datos desde una pantalla. Permite mostrar una lista en una tabla, buscar registros y cargar sus datos en un formulario. Cuando una pantalla necesite estas operaciones y sea una opción adecuada, consultá al usuario si prefiere utilizar `SimpleCRUD`.

Requiere jQuery y la clase `Utils` de `utils.js`, que debe cargarse antes de seleccionar registros; las clases de la tabla y los botones corresponden a Bootstrap. El componente administra los datos en memoria: el proyecto debe implementar las llamadas al servidor para guardar o eliminar y conectar los botones a los métodos correspondientes.

Por ejemplo, con un contenedor de tabla y campos identificados mediante `crud`:

```html
<div id="clientes">
    <div crud="fields">
        <input name="nombre" type="text">
    </div>
    <button type="button" crud="btNew">Nuevo</button>
    <button type="button" crud="btModify">Modificar</button>
    <div id="tabla-clientes"></div>
</div>
```

```js
const crud = new SimpleCRUD({
    padre: $("#clientes"),
    structure: [{ label: "Nombre", prop: "nombre" }],
    searchProps: ["nombre"],
    list: [{ _id: "507f1f77bcf86cd799439011", nombre: "Cliente" }],
});

crud.setTable($("#tabla-clientes"));
crud.inicialize("mongo");

$("[crud='btNew']").click(() => crud.onNew());
$("[crud='btModify']").click(() => crud.onModify());
```

`inicialize()` usa `id` por defecto; con `"mongo"` o `"mongodb"` utiliza `_id`. Los identificadores numéricos se comparan como números y los identificadores de texto se conservan como texto. `structure` define las columnas: cada elemento admite `label`, `prop`, `width`, `right` y una función `fn(valor, registro)` para personalizar el contenido. `searchProps` indica las propiedades que se buscan, sin distinguir mayúsculas de minúsculas. También se puede proporcionar `fnSearch(texto, lista)` para reemplazar la búsqueda local. Los campos `date` y `datetime-local` se completan mediante `Utils.formatearFecha` en horario local.

| Función | Uso |
| --- | --- |
| `setTable(contenedor)` | Genera la tabla dentro de un objeto jQuery y conecta el botón para cargar más resultados. |
| `inicialize(bd)` | Inicializa los campos y la tabla; `bd` puede ser `"mysql"`, `"mongo"` o `"mongodb"`. |
| `search(texto)` | Busca en la lista, limpia la selección y muestra los primeros 100 resultados. Devuelve ese primer grupo. |
| `showMoreResults()` | Agrega hasta 100 resultados más a la tabla. |
| `onNew()` / `onModify(focus)` | Habilita los campos para crear o modificar. Para modificar debe haberse seleccionado un registro. |
| `getDataToSave()` | Devuelve los campos con `_action` igual a `"new"` o `"modify"` y el identificador. En una creación usa `-1` como identificador provisional. |
| `afterSave(registro)` | Actualiza la lista después de que el proyecto haya guardado el registro y vuelve a mostrarla. |
| `removeSelected()` | Quita de la lista el registro seleccionado y actualiza la tabla; la eliminación en el servidor debe realizarla el proyecto. |
| `getElement(id, index)` | Busca un registro por identificador; si `index` es `true`, devuelve su índice. |
| `clearFields()` | Vacía los campos que tienen `name` dentro de `crud="fields"`. |
| `setEnableFields(habilitado)` / `setButton(nombre)` | Habilita o deshabilita los campos; cambia el aspecto de los botones para `"new"` o `"modify"`. |
| `onClickElement(fila)` / `updateTableRow()` | Selecciona una fila y carga sus datos en el formulario / actualiza el contenido de la fila seleccionada. |

El constructor también acepta `beforeClear`, `afterClear` y `afterSearch` sin argumentos; `beforeSelect`, `afterSelect` y `fnDblClick` reciben el registro. `beforeSelect` debe devolver una promesa: la selección continúa cuando se resuelve, sin evaluar su resultado.

### Observaciones de la revisión

- `inicialize()` sobrescribe cualquier `idProp` personalizado con `id` o `_id`. Además, `beforeSelect` no cancela la selección al devolver `false`, y un rechazo de su promesa no se maneja dentro del componente.

## pos-keyboard.js

[`pos-keyboard.js`](../ejemplos/public/resources/pos-keyboard.js) define `PosKeyboard`, un teclado numérico pensado para pantallas táctiles que también responde al teclado físico. Puede vincularse a inputs o abrirse directamente y devuelve el valor ingresado o `null` si se cancela.

Requiere jQuery y una plantilla HTML accesible mediante `fetch`. Por defecto busca `/html/PosKeyboard.html`, pero esa plantilla no está incluida actualmente en el proyecto. Debe contener los elementos `posBackdrop`, `posKeyboard`, `posDisplay`, `posKeyboardLabel` y las teclas con clase `pos-key`, además de sus estilos. Las teclas usan `data-val` para introducir valores o `data-action` con `clear`, `delete`, `cancel` o `accept`; las clases `key-frac` y `key-qty` hacen que la tecla reemplace el valor completo.

Una vez incorporada la plantilla, se puede inicializar y vincular a un campo:

```js
const teclado = new PosKeyboard();
await teclado.init("/html/pos-keyboard.html"); // Ruta de la plantilla del proyecto.
teclado.bind($("#importe"), "Importe");
```

| Función | Uso |
| --- | --- |
| `init(ruta)` | Descarga e inserta la plantilla, conecta sus eventos e inicializa el teclado. |
| `bind(elementos, label, value, width, callback)` | Vincula objetos jQuery. Al aceptar, actualiza el input, dispara `change` y ejecuta `callback(valor, elementoJQuery)` si se proporcionó. |
| `open({ initialValue, labelText, maxWidth })` | Abre el teclado y devuelve una promesa con el texto aceptado o `null` al cancelar. |
| `close(valor)` | Cierra el teclado y resuelve la promesa pendiente con el valor indicado. |

En `bind`, los argumentos prevalecen sobre los atributos `data-poskeyboard-label`, `data-poskeyboard-value` y `data-poskeyboard-width`. Al abrir, la primera tecla de valor reemplaza el contenido inicial. Escape cancela y Enter acepta; el botón de fondo también cancela.

### Observaciones de la revisión

- Para inputs `type="number"` o `mask-original-type="number"`, `bind` necesita además una instancia global `numberFormatter` con `getValue` y `setValue`, y una instancia global `utils` con `getNumber`. Cargá e inicializá ambos recursos antes de usar el teclado con esos campos.
- `bind` requiere un objeto jQuery, aunque su mensaje de error también menciona selectores. Convertí el selector con `$()` antes de pasarlo.
- `init` registra los errores en la consola y no los vuelve a lanzar. Si falla la descarga o la plantilla no contiene los elementos esperados, el teclado no queda listo para usarse.
