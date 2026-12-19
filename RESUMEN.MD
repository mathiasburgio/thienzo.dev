# Resumen del proyecto

## Objetivo y alcance inicial

Página personal de un desarrollador de software. Debe transmitir profesionalismo, disposición a experimentar y buscar soluciones fuera de lo convencional, y espacio para el humor.

En catálogos y páginas de servicios, priorizar el contenido principal y evitar introducciones repetitivas; en los modales, mostrar primero la información o decisión relevante. La página principal puede dedicar más espacio a presentar la identidad personal.

El tema inicial sigue la preferencia del dispositivo. Una elección manual en la página se guarda en `localStorage` y prevalece sobre esa preferencia; mientras no haya una elección manual, el tema sigue los cambios del sistema.

Las páginas de error 403 y 404 usan la plantilla de `RULES`, adaptada a la identidad, navegación y tema visual del sitio.

Se recuperaron de `OLD` el `index`, el catálogo de hardware y la página de servicio técnico. Servicio técnico es la única página del servicio; se descartó la página separada de reparaciones. El resto de las secciones y funcionalidades de la primera versión está pendiente de definir.

## Usuarios y acciones principales

Los visitantes previstos son potenciales clientes que buscan soporte técnico, hardware o desarrollo de software, y personas curiosas. También habrá administradores que podrán subir archivos.

El servicio de asesoramiento para analizar o comparar publicaciones de equipos de tiendas externas cuesta, por ahora, $80.000.

El catálogo de hardware aclara que los precios no incluyen envío, están sujetos a disponibilidad y que algunos productos se consiguen por pedido; se recomienda consultar disponibilidad y plazo de entrega.

El horario de atención es de 9:00 a 13:00 y de 15:00 a 19:00. La atención fuera de horario tiene un costo extra y está sujeta a disponibilidad.

Las acciones concretas de cada perfil están pendientes de definir.

## Usuarios simultáneos, carga y cuellos de botella

Se espera una concurrencia muy baja; la página no está pensada para consumo masivo. No se definieron cifras para el uso habitual y los picos, ni operaciones con mayor carga o posibles cuellos de botella.

## Uso simple o multitenant

Sistema de uso simple para una sola cuenta, sin multitenant.

## Base de datos

El sitio usa MongoDB con Mongoose para registrar visitas y clics. El servidor usa `MONGO_URI`, reintenta la conexión si MongoDB está temporalmente inaccesible y abre el puerto cuando la conexión y las colecciones están listas. Se incorporaron los modelos y servicios de `registros` y `contadores` de los ejemplos.

La colección `visitas` guarda los eventos de Inicio, Hardware, Servicio técnico, Descargas y Presupuestador, con UUID del navegador y fecha y hora del servidor. La llave `visitas_inicio` de `contadores` totaliza las cargas de Inicio. En réplicas y clústeres, ambos registros se actualizan en una transacción. En una instancia independiente, el total se calcula a partir de los eventos guardados al registrar una visita de Inicio y al arrancar el sitio. El [caso de uso de Inicio](casos-de-uso/index.md) detalla el seguimiento y su alcance.

El panel `/archivos` muestra las visitas a Inicio y las aperturas de fichas por recurso y sección para el mes anterior, el mes actual y el total, con meses de Buenos Aires. Los eventos históricos de productos se incluyen en la tabla; el seguimiento de proyectos, laboratorio y publicaciones comienza al incorporar esta funcionalidad. La consulta requiere la contraseña del panel.

Para las visitas a Inicio y las aperturas de fichas, se registra como máximo una acción por navegador y recurso cada 24 horas desde la última acción contada. Los eventos históricos no se recalculan. El límite se guarda en la colección `visitas` con tipo `limite_metrica` y no forma parte de los totales.

## Cobros y modalidad

Por el momento no habrá cobros desde el sistema.

## Subidas y almacenamiento de archivos

La página `/archivos` permite reemplazar los archivos JavaScript que alimentan las secciones de Inicio, el catálogo de hardware y los trabajos del servicio técnico. Cada archivo exporta su lista con `export default` y admite textos entre acentos graves, incluso en varias líneas. Las operaciones de archivos requieren la contraseña `ARCHIVOS_PASSWORD` y comparten `createLimit(30, 5)` por IP; cuentan tanto las solicitudes exitosas como las fallidas. La subida acepta archivos JS de hasta 1 MB mediante Multer y los reemplaza de forma atómica en `uploads/data/`, que se publica en `/uploads/data/`; `uploads/` está excluido de Git. El navegador importa y ejecuta los archivos sin validar su sintaxis o contenido al subirlos. Las plantillas se guardan en `public/resources/templates/`.

Al validar la contraseña en `/archivos` se carga la lista de imágenes y se habilita la descarga de un backup ZIP con los archivos de `uploads/data/` y `uploads/images/`. La descarga vuelve a comprobar la contraseña en el servidor; al modificarla en la página es necesario validarla otra vez.

`asistencia-tecnica.js` alimenta exclusivamente el listado de trabajos y tarifas de `/servicio-tecnico`; no se carga en Inicio. Cada elemento admite `name`, `description`, `details` opcional, `price` numérico o `null` (que se muestra como «Consultar»), `priceUnit` opcional y `hide`. Los cambios se reflejan en la página de servicio técnico al volver a cargarla.

Los elementos de esos archivos pueden tener una propiedad booleana `hide`: `true` evita que se muestren en la portada y el catálogo; `false` o la ausencia de la propiedad permiten mostrarlos. La interfaz usa `hide` sin compatibilidad con la propiedad anterior.

Los elementos de `inicio-proyectos.js` e `inicio-laboratorio.js` pueden tener `yearStart` y `yearEnd`, que deben ser años enteros. Si ambos valores son iguales, se muestra un año puntual; si son distintos, se muestra el período; si `yearEnd` se omite o es `null`, se muestra como período en curso (`yearStart–actualidad`). Sin un `yearStart` válido no se muestra ningún año. Las fechas aparecen junto a la categoría en las tarjetas y los detalles. Los productos no muestran años.

El panel `/archivos` también permite administrar imágenes públicas: subir archivos JPEG, PNG y WebP, renombrarlos, eliminarlos y copiar su URL. La página convierte las nuevas imágenes a WebP en el navegador con browser-image-compression 2.0.2, intenta conservar sus dimensiones y limita el peso final a 200 KB. Si no alcanza ese peso con la calidad configurada, avisa antes de subir; la API limita el archivo a 1 MB y verifica extensión, MIME y firma binaria. La contraseña global del panel se envía en el encabezado `X-Archivos-Password` y aplica tanto a los archivos de contenido como a las imágenes. Las imágenes se guardan en `uploads/images/`, directorio que se crea al primer envío, y se sirven desde `/uploads/images/`. Cada acción de imagen tiene un límite de 20 solicitudes por IP cada 15 minutos; se cuentan éxitos y fallos. Las imágenes de portada de las tarjetas de productos, proyectos, laboratorio, publicaciones y hardware usan una relación 16:9; se recomienda prepararlas en 1024 × 576 px. En Hardware, la foto del producto se muestra completa sobre un fondo neutro dentro del marco 16:9.

Cada objeto de `hardware.js` admite `position`, un número que ordena el catálogo de menor a mayor. Si falta, se usa `100`; productos con el mismo valor conservan su orden en el archivo.

Todos los campos de texto visibles administrados en los archivos (incluidos nombres, descripciones, detalles, categorías, estados, captions, aclaraciones, unidades de precio y textos de enlaces) se interpretan como HTML. Los precios permanecen como datos numéricos; las URLs y los textos alternativos de imágenes conservan su semántica de metadatos. En Inicio, las descripciones de las tarjetas se limitan a tres líneas y el modal muestra el contenido completo.

Los elementos con una URL pueden personalizar el texto del enlace final mediante la propiedad opcional `linkText` (por ejemplo, «Jugar ahora» para un videojuego). Si se omite o está vacía, se conserva el texto predeterminado de cada sección.

Los enlaces de detalle del Inicio, incluidos productos, proyectos, laboratorio y publicaciones, se abren en una pestaña nueva para mantener abierta la página principal.

En los modales de Inicio, las galerías con varios elementos se muestran en un carrusel Bootstrap con flechas y puntos de navegación debajo. Las leyendas reservan siempre dos líneas y se truncan con puntos suspensivos cuando son más largas. En productos, proyectos y laboratorio, los detalles aparecen debajo de la galería o del medio individual. Las galerías de fotos de esas secciones empiezan a avanzar solas luego de una breve pausa al abrir el modal. Al moverlas manualmente, se detiene el avance automático durante ese modal. Si hay videos o el dispositivo pide reducir el movimiento, el avance es manual.

Los modales de productos, proyectos y laboratorio permiten compartir por WhatsApp. El enlace usa `https://thienzo.dev/?share=<tipo>&item=<slug>`; al abrirlo, Inicio carga el archivo de la sección y muestra directamente el detalle correspondiente. No hace falta URL propia del producto para compartirlo.

En esos modales, «Compartir» aparece primero y el enlace de destino queda a la derecha como acción principal.

En La ranita saltarina, el modal inicial avisa que los comandos por micrófono se probaron en Google Chrome y Microsoft Edge, que pueden no estar disponibles en otros navegadores y que también se puede jugar con botones o teclado. Los controles permanecen visibles.

La página `/descargas` muestra los enlaces de `enlaces-descarga.js`, administrado desde `/archivos` como los demás archivos de contenido. Cada elemento admite `name`, `description`, `url` y `hide`; solo se muestran enlaces HTTP o HTTPS, y `hide: true` los oculta. La plantilla está en `public/resources/templates/` y debe subirse desde `/archivos` en cada instalación.

El [presupuestador público](casos-de-uso/presupuestador.md) guarda el perfil, el logo reducido a un máximo de 300 × 300 px, el catálogo y los presupuestos numerados en `localStorage`. El sitio sirve la pantalla y la plantilla de impresión. El visitante puede descargar y restaurar un respaldo JSON desde otro navegador, compartir el presupuesto por WhatsApp y guardar una constancia A4 de los trabajos finalizados.

## Estrategia de pruebas

No se crearán ni ejecutarán tests para este proyecto.

## Decisiones y dudas pendientes

Se inicia una nueva etapa desde cero. Las decisiones anteriores y el contenido de `OLD/` no se consideran vigentes salvo que el usuario los confirme.

- Definir las secciones, funcionalidades y acciones de los visitantes para la primera versión.
- Definir tipos de archivos adicionales y su organización en el almacenamiento local.
- Precisar, si resulta necesario, estimaciones de concurrencia y posibles operaciones de mayor carga.
