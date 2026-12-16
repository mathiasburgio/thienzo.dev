# Presupuestador

La herramienta pública está disponible en `/presupuestador` y en Otros servicios, en Inicio. Cualquier visitante puede usarla desde su navegador.

## Configurar el negocio

En la primera visita, el visitante ve un modal que explica el almacenamiento local y puede empezar de cero o recuperar una copia. En Mi negocio puede guardar responsable, empresa, dirección, teléfono de WhatsApp, sitio web o red social, alias y titular. Al elegir un logo JPG, PNG o WebP, el navegador lo reduce a un máximo de 300 × 300 px, conserva su proporción y lo guarda. Es posible quitarlo desde la misma pantalla.

## Administrar el catálogo

En Catálogo se pueden crear, editar y eliminar productos, servicios y adicionales. Los productos y servicios tienen detalle, costo, margen sobre costo, precio final editable y unidad. Los adicionales tienen detalle y valor. Al eliminar una entrada se pide confirmación y se conservan las copias en los presupuestos.

## Armar y compartir un presupuesto

El editor sugiere el siguiente número de presupuesto y permite editarlo. El número debe ser único dentro del historial. El usuario puede registrar cliente, teléfono, dirección y plazo inmediato o a coordinar. Puede tildar ítems del catálogo o agregar uno manual. Al elegir un ítem se copia al presupuesto y puede cambiarse el detalle, el precio, la cantidad y la unidad de esa copia. Los adicionales se cobran una sola vez por ítem. Los conceptos se muestran en una tabla con encabezados compartidos.

El presupuesto requiere un número y al menos un ítem válido. Guardar presupuesto lo registra en el historial. Las acciones de WhatsApp, portapapeles y PDF también guardan la versión actual. WhatsApp abre el mensaje en el chat del teléfono informado para que el usuario lo revise y lo envíe. El texto incluye el detalle, los adicionales, el total en pesos argentinos y el horario si se indicó. La acción de copiar ofrece un campo seleccionable si el navegador no permite acceso al portapapeles.

## Consultar el historial y generar la constancia

En Historial se puede buscar por número, cliente o estado y reabrir cada presupuesto. El estado se cambia manualmente entre Presupuestado, Aprobado y Finalizado. Al marcarlo como Finalizado, se habilita Generar PDF formal, que abre la constancia A4 en la impresión del navegador. El usuario puede elegir Guardar como PDF. La constancia incluye los datos y el logo vigentes del negocio, datos del cliente, plazo, importes, alias y titular.

## Descargar y cargar una copia

Descargar configuración guarda un archivo JSON con los datos de negocio, el logo, el catálogo y los presupuestos guardados. El archivo se puede abrir mediante Cargar configuración en otra computadora o navegador. Antes de reemplazar datos existentes o cambios sin guardar, se pide confirmación. Un archivo inválido se rechaza antes de modificar los datos actuales. La información se lee y escribe en `localStorage` y permanece asociada al perfil del navegador y al sitio.
