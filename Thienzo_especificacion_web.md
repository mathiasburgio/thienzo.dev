# Thienzo — Especificación del sitio web personal y plataforma de atención

**Versión:** 1.0 · 27 de noviembre de 2026  
**Identidad profesional:** Mathias Burgio  
**Marca:** Thienzo (T-H-I-E-N-Z-O)  
**Dominio propuesto:** `thienzo.dev` (disponibilidad pendiente de verificar)  
**Estado:** propuesta consolidada para diseño y desarrollo. Las decisiones técnicas y comerciales pendientes están identificadas al final.

## 1. Visión y objetivos

Construir una página personal sencilla, moderna y profesional que reúna las distintas actividades de Mathias Burgio: desarrollo de software, productos propios, proyectos para clientes, experimentación tecnológica, creación de contenido, consultoría informática y venta de equipamiento.

La página no debe parecer un currículum, una agencia genérica, un comercio de computación ni un portfolio artístico. La idea es mostrar a una persona capaz de convertir ideas en soluciones reales, con una identidad flexible que no la encasille en una única actividad.

Objetivos:

- Exhibir y comercializar productos propios.
- Demostrar experiencia mediante proyectos reales para clientes.
- Mostrar inventos, curiosidades y experimentos personales en un espacio diferenciado.
- Integrar el contenido publicado en Instagram, Facebook y YouTube.
- Ofrecer un catálogo de equipamiento sin convertirlo en protagonista de la portada.
- Canalizar consultas profesionales y establecer tarifas, prioridades y disponibilidad antes de intervenir.
- Diferenciar el soporte informático puntual del soporte incluido en contratos de software.
- Administrar contenido, precios y solicitudes sin tener que modificar el código para cada cambio.

## 2. Identidad de marca

| Elemento | Definición |
|---|---|
| Marca pública | Thienzo |
| Nombre real | Mathias Burgio (sin tilde, con H) |
| Dominio preferido | thienzo.dev |
| Eslogan | Invento cosas, algunas funcionan. |
| Descriptor | Desarrollador y emprendedor |
| Redes sociales | Instagram, Facebook y YouTube; idealmente @thienzo en las tres |
| Usuario alternativo | @thienzo.dev, si el primero no está disponible y la plataforma lo admite |
| Imagen personal | Fotografía real del titular; el logotipo queda como identificador de la web |

La secuencia **THI** conecta gráficamente Mathias con Thienzo. No eliminar la H ni modificar la escritura de la marca.

La marca puede representar tanto el trabajo profesional como el contenido creativo. En los videos, Mathias será el creador que inventa, desarrolla y explica; Thienzo podrá aparecer como alter ego más cuestionador, crítico y dispuesto a salir a la calle. No es necesario explicar esta dualidad en el sitio ni introducir el personaje en todos los contenidos.

### Criterios visuales

- Estética minimalista, limpia, contemporánea y profesional; referencias conceptuales: portadas de creadores de productos, portfolios minimalistas y bento grids moderados.
- Tipografía sugerida: Inter o Geist.
- Fondo claro (#FAFAFA), texto principal (#18181B), secundario (#71717A), bordes y superficies neutros. Acento azul #2563EB opcional, no definitivo.
- Ancho máximo de contenido orientativo: 1100–1200 px. Márgenes generosos y buena jerarquía tipográfica.
- Tarjetas discretas, fotografías reales, capturas de interfaces y logos propios. Evitar imágenes de stock que hagan pasar prototipos por trabajos terminados.
- Sin animaciones excesivas, terminales falsas, barras de habilidades, listados de frameworks ni efectos decorativos innecesarios.
- Diseño responsive, especialmente cómodo en celular, porque gran parte del tráfico llegará desde redes y WhatsApp.
- El logo puede ser un wordmark tipográfico `thienzo.`; el diseño definitivo queda abierto.

## 3. Estructura del sitio

### 3.1 Navegación y rutas

| Ruta sugerida | Propósito |
|---|---|
| `/` | Portada personal |
| `/productos` | Productos propios que se comercializan |
| `/productos/:slug` | Detalle de producto, cuando sea necesario; alternativamente enlace a su web |
| `/proyectos` | Trabajos a medida para clientes y organizaciones |
| `/proyectos/:slug` | Ficha o caso de proyecto |
| `/laboratorio` | Inventos y experimentos personales |
| `/laboratorio/:slug` | Detalle de creación o experimento |
| `/contenido` | Videos y publicaciones |
| `/hardware` | Catálogo de equipamiento |
| `/hardware/:slug` | Detalle del artículo, si aporta valor |
| `/servicios` | Servicios profesionales y condiciones |
| `/atencion` | Entrada unificada desde WhatsApp y desde el sitio |
| `/atencion/soporte` | Calculadora y solicitud de asistencia informática |
| `/atencion/consultoria` | Consulta profesional y coordinación de reunión |
| `/atencion/desarrollo` | Solicitud de proyecto a medida |
| `/contacto` | Canales y medios de contacto |
| `/admin` | Administración privada |

Menú principal sugerido: Productos · Proyectos · Laboratorio · Contacto. Hardware, servicios y atención deben estar accesibles desde el menú secundario, pie o una llamada a la acción discreta. En móvil, usar un menú simple.

### 3.2 Portada: orden de secciones

#### A. Presentación

Logotipo Thienzo, navegación, fotografía personal, nombre y descripción.

Texto inicial propuesto:

> DESARROLLADOR & EMPRENDEDOR
>
> Hola, soy Mathias Burgio.
>
> Invento cosas, algunas funcionan.
>
> Desarrollo productos, resuelvo problemas y convierto ideas en realidad.

Enlaces a Instagram, Facebook, YouTube y contacto. Una llamada a la acción para conocer el trabajo puede llevar a la sección de productos.

#### B. Mis productos

Subtítulo: «Soluciones tecnológicas que desarrollo y comercializo.»

Esta sección es para productos propios que se venden como soluciones replicables, tanto SaaS como hardware propio. No confundir con hardware de terceros ni trabajos exclusivos para clientes.

| Producto | Descripción breve |
|---|---|
| Mateflix | Sistema de gestión comercial |
| SaboresYa | Gestión gastronómica |
| Distrimate | Gestión de distribuidoras |
| AnimaTV | Cartelería digital |
| MakerIO | Gestión de talleres de impresión 3D |
| VISOR360 | Consultor de precios y equipamiento comercial propio |

Cada tarjeta tendrá logo o imagen, nombre, descripción breve y enlace de información, demostración o sitio comercial. No reproducir planes y precios que ya se administran en las webs de producto, salvo decisión explícita.

#### C. Proyectos a medida

Subtítulo: «Problemas reales. Soluciones personalizadas.»

Trabajos específicos para clientes, empresas y organizaciones. Sirven para demostrar capacidad profesional y experiencia en resolver problemas reales. No se presentan como productos disponibles para cualquier cliente sin adaptación.

Ejemplos iniciales:

- RPS Bikes: asistente comercial con IA y catálogo de motocicletas.
- Los Baguales: sistema de gestión de cantina.
- Sistema de gestión para una actividad de viajes (nombre y detalles por completar).
- Laboratorio Biocliva: portal de resultados clínicos (propuesta pendiente de ejecución; no presentar como proyecto entregado ni publicar sin autorización).

Ficha de cada proyecto: necesidad, solución desarrollada, imágenes autorizadas, funcionalidades, estado real, enlaces públicos y videos relacionados, si existen. No inventar resultados, testimonios ni métricas. Mostrar únicamente información que pueda difundirse legítimamente; excluir credenciales, datos de pacientes y datos confidenciales de clientes.

#### D. Mi laboratorio

Subtítulo: «Ideas, experimentos y cosas que hago por curiosidad.»

Espacio para proyectos propios no necesariamente comerciales. Permite mostrar pruebas, prototipos, ideas en desarrollo y experimentos que no funcionaron.

Ejemplos: GTA Roque Pérez, mapa de sentidos de las calles, reproductor NFC, contador de seguidores, objetos funcionales diseñados para impresión 3D. Identificar cada uno con su estado real: idea, prototipo, en desarrollo, publicado o archivado. El reproductor NFC, por ejemplo, debe permanecer como idea si todavía no está construido.

Cada ficha puede contener descripción, imágenes, demo, video, proceso de creación y aprendizajes. Los experimentos deben ser independientes de los sistemas comerciales en producción.

#### E. Lo último que publiqué

Mostrar las últimas 3–4 publicaciones de Instagram, Facebook o YouTube. Usar miniaturas, títulos y enlaces a las publicaciones originales. No es necesario un feed automático en la primera versión.

Un video puede estar vinculado a un producto, proyecto a medida o experimento. Varios videos pueden pertenecer a un mismo proyecto. Una publicación independiente también debe ser posible.

No publicar videos o títulos ficticios como si ya existieran. Las miniaturas de prueba deben eliminarse al lanzar el sitio.

#### F. Acceso discreto a hardware

No mostrar una grilla de computadoras, impresoras o periféricos en la portada. Solo una pequeña llamada a la acción, cerca del final:

> ¿Buscás equipamiento tecnológico?
>
> Computadoras, impresoras y periféricos.
>
> Ver catálogo →

#### G. Contacto profesional

> ¿Trabajamos juntos?
>
> Desarrollo, consultoría y soluciones tecnológicas.
>
> Contactarme →

El botón puede dirigir a `/atencion` para ordenar la demanda. Los prospectos de proyectos y compradores no deben ser obligados a pasar por una calculadora técnica.

#### H. Pie de página

Thienzo · Mathias Burgio · Servicios · Hardware · Atención · Contacto · Redes sociales. Incluir privacidad y condiciones de atención donde corresponda.

### 3.3 Esquema visual simplificado

```text
THIENZO.                      Productos | Proyectos | Laboratorio | Contacto
──────────────────────────────────────────────────────────────────────────
Hola, soy Mathias Burgio.                                  [Fotografía]
Invento cosas, algunas funcionan.
Desarrollo productos, resuelvo problemas y convierto ideas en realidad.
[Instagram] [Facebook] [YouTube]

MIS PRODUCTOS
[Mateflix]       [SaboresYa]      [Distrimate]
[AnimaTV]        [MakerIO]        [VISOR360]

PROYECTOS A MEDIDA                                    Ver todos →
[Cliente / proyecto 1]          [Cliente / proyecto 2]
[Cliente / proyecto 3]          [Cliente / proyecto 4]

MI LABORATORIO                                        Explorar →
[Mapa de calles]     [GTA Roque Pérez]    [Experimentos]

LO ÚLTIMO QUE PUBLIQUÉ
[Video vertical]     [Video vertical]    [Video vertical]

¿Buscás equipamiento tecnológico?                    Ver catálogo →

¿Trabajamos juntos?                                  Contactarme →
──────────────────────────────────────────────────────────────────────────
Thienzo · Mathias Burgio · Servicios · Hardware · Atención · Redes
```

## 4. Catálogo de hardware

Catálogo informativo, no e-commerce completo. Incluir computadoras, notebooks, mini PC, impresoras, lectores, periféricos y equipamiento comercial según oferta real.

Datos mínimos: nombre, categoría, descripción, características, fotografías, disponibilidad (en stock, bajo pedido, consultar, no disponible), precio opcional, fecha de actualización, garantía o condiciones cuando correspondan y botón de consulta por WhatsApp.

No implementar carrito, pagos online ni sincronización con Mercado Libre en el MVP. Se pueden vender productos adquiridos a terceros o bajo pedido; no afirmar stock que no existe. El botón debe preparar un mensaje con el producto consultado. El catálogo debe poder compartirse directamente con quien pregunta por una computadora o impresora.

## 5. Atención profesional y WhatsApp

### 5.1 Separación de canales

Se propone mantener el número actual como canal profesional de Mathias / Thienzo y crear un segundo número exclusivo para ventas y soporte de los SaaS. No crear un número por cada SaaS.

**Número profesional:** reparaciones, diagnóstico, instalaciones, mantenimiento informático, venta de hardware, consultoría, desarrollos a medida y trabajos fuera de contratos. Atención según disponibilidad y condiciones acordadas.

**Número de software:** ventas y asistencia de Mateflix, SaboresYa, Distrimate, AnimaTV, MakerIO y demás sistemas incluidos. Soporte según plan o contrato, sin aplicar automáticamente los recargos del servicio informático general. También atender fallas cubiertas de sistemas a medida, según el contrato y canal correspondiente.

Migración: comunicar el nuevo número a clientes de software dentro de las aplicaciones, en avisos y canales habituales. Actualizar enlaces de contacto. Durante una transición razonable, redirigir a los clientes que continúen escribiendo al número anterior sin dejarlos sin asistencia.

### 5.2 Mensaje automático — número profesional

Texto propuesto, con un único enlace principal y una derivación excepcional para clientes de software:

> ¡Hola! Gracias por comunicarte.
>
> La asistencia informática, las consultas técnicas y los diagnósticos son servicios arancelados. Se cobra el tiempo de intervención, independientemente de que el inconveniente pueda resolverse.
>
> Las tarifas dependen del tipo de trabajo, la urgencia y el horario solicitado. La atención está sujeta a disponibilidad y confirmación previa.
>
> Para conocer los costos o coordinar una solicitud, ingresá acá:
> 👉 https://thienzo.dev/atencion
>
> Si sos cliente de alguno de mis sistemas, utilizá el canal de soporte de software: [enlace al nuevo WhatsApp].

El dominio y el número deben reemplazarse por los definitivos. Las consultas comerciales iniciales de compra o contratación no se arancelan por el solo hecho de preguntar; las intervenciones técnicas sí. Aclarar esta diferencia en el portal y ajustar el mensaje si se detecta confusión.

No terminar con «si preferís, dejame tu mensaje y te responderé», porque la intención es canalizar las solicitudes en lugar de sostener la expectativa de respuesta inmediata.

### 5.3 Mensaje automático — número de software

> ¡Hola! Bienvenido al canal de atención y soporte de nuestros sistemas.
>
> Para agilizar tu consulta, indicame qué sistema utilizás, el nombre de tu comercio y el inconveniente o consulta que tenés.
>
> Si todavía no sos cliente, también podés solicitar información sobre nuestros productos por este medio.
>
> La atención se realiza según los horarios y condiciones del servicio contratado.

### 5.4 Respuesta rápida si el cliente ignora el enlace

> Para coordinar la asistencia, ingresá al enlace del mensaje anterior. Allí vas a poder seleccionar el inconveniente, la urgencia y consultar el costo de atención antes de solicitar el servicio.

No iniciar un diagnóstico técnico por WhatsApp antes de acordar las condiciones. Las consultas comerciales y el soporte cubierto por contratos no deben ser tratados como asistencia arancelada general.

### 5.5 Implementación opcional con Cloud API

La primera versión puede usar los mensajes de bienvenida y ausencia de WhatsApp Business con un enlace corto y legible. No es imprescindible integrar una API para lanzar la página.

Como mejora posterior, evaluar WhatsApp Cloud API y la posibilidad de coexistencia con WhatsApp Business para el mismo número. En caso de ser compatible, responder a mensajes entrantes mediante webhook y un mensaje interactivo `cta_url` con botón «Consultar tarifas» o «Coordinar atención» que abra `/atencion` sin exponer una URL larga. Evitar repetir bienvenidas innecesariamente; aplicar deduplicación e idempotencia de eventos. Mantener la atención humana.

Verificar antes de implementar: elegibilidad del número para coexistencia, ventana de atención aplicable, formatos admitidos, tarifas oficiales vigentes de Meta, costos de intermediarios si existieran y políticas de mensajes. No fijar en el sistema los valores o cupos gratuitos mencionados durante la conversación: no se consideran confirmados para el lanzamiento. No usar integraciones no oficiales de WhatsApp Web.

## 6. Portal de atención `/atencion`

Diseñado para usuarios de celular que llegan desde WhatsApp. Debe cargar rápido y evitar obligarlos a leer toda la portada.

Encabezado: Mathias Burgio / Thienzo — Atención y servicios tecnológicos.

Título: «¿En qué puedo ayudarte?»

| Opción | Acción |
|---|---|
| Soporte informático | Calculadora de tarifas, modalidades y solicitud |
| Soporte de mis sistemas | Abrir canal de software o elegir sistema y derivar |
| Comprar equipamiento | Abrir catálogo de hardware |
| Desarrollo a medida | Formulario breve para describir el proyecto |
| Consultoría tecnológica | Consultar tarifas y coordinar reunión |
| Conocer mis trabajos | Volver a la página personal |

Priorizar las opciones relevantes, con una breve descripción y enlaces claros. Evitar menús anidados innecesarios.

## 7. Calculadora de servicios informáticos

### 7.1 Objetivo

Que el cliente conozca el costo estimado antes de solicitar asistencia. Regular la demanda mediante disponibilidad y precio, no mediante la expectativa de respuesta inmediata. El servicio no se cobra exclusivamente por haber solucionado el inconveniente: diagnóstico, revisión y tiempo invertido son trabajo profesional.

### 7.2 Flujo de usuario

1. Elegir tipo de trabajo: instalación de impresora, instalación de token o certificado digital, configuración de software, diagnóstico de computadora, problemas de red, recuperación de datos (diagnóstico inicial) u otro.
2. Elegir modalidad: remota, entrega de equipo en oficina o presencial a domicilio/comercio, según las opciones habilitadas para el servicio.
3. Elegir cuándo necesita atención: programada, prioritaria durante la jornada o urgente. Indicar fecha/franja solicitada cuando corresponda.
4. Consultar disponibilidad y precio desglosado; distinguir horario comercial, fuera de horario, fines de semana y feriados.
5. Aceptar explícitamente las condiciones, informar nombre, contacto y descripción breve del problema.
6. Enviar solicitud. Generar identificador y registrar el presupuesto orientativo en el panel. Permitir compartir la solicitud por WhatsApp con un texto prearmado.
7. El profesional confirma o rechaza, ofrece una alternativa o pide información. La solicitud no constituye un turno confirmado ni garantiza solución.

### 7.3 Modelo de precios configurable

Cada servicio define un precio base y qué incluye (por ejemplo, instalación concreta, diagnóstico inicial o bloque de hasta cierta cantidad de minutos). Las horas adicionales requieren aceptación del cliente, según las condiciones informadas. Los casos no tarifables de antemano muestran «Requiere evaluación» y, cuando corresponda, el costo del diagnóstico inicial.

Ejemplo de tarifas en ARS, únicamente para desarrollo y pruebas:

| Servicio | Base ilustrativa |
|---|---:|
| Instalación de impresora | $20.000 |
| Instalación de token/certificado digital | $25.000 |
| Configuración de software | $20.000 |
| Diagnóstico de computadora | $25.000 |
| Problemas de red | $30.000 |
| Diagnóstico para recuperación de datos | $40.000 |

| Variable | Ejemplo configurable |
|---|---|
| Programado | 0% |
| Prioritario | +50% |
| Urgente | +100% |
| Fuera de horario | +50% |
| Fin de semana o feriado | +100% |
| Visita presencial | +$15.000 |

Todos los valores son ejemplos, NO tarifas aprobadas. También se mencionó como alternativa una tarifa única para fuera de horario de +150%; definir la política comercial definitiva antes de publicar.

Implementación propuesta si se permite acumular recargos: `total = base × factorUrgencia × factorHorario + adicionalPresencial`. El administrador podrá configurar una política no acumulativa si lo prefiere. No duplicar recargos de forma inadvertida. Mostrar el desglose completo antes de confirmar.

Ejemplo: instalación de impresora a $20.000, atención urgente (×2), fuera de horario (×1,5), remota = $60.000 de ejemplo. Si la política cambia, calcular según la configuración guardada, no según constantes del frontend.

El horario se determina por la franja de atención solicitada, no simplemente por la hora en que el usuario abre el formulario. Usar zona `America/Argentina/Buenos_Aires`. Horarios, feriados, días no laborables, prioridades, límites y disponibilidad son administrables. Deshabilitar «urgente» cuando no haya disponibilidad; no prometer atención inmediata si no está confirmada.

### 7.4 Condiciones a mostrar antes de solicitar

- El diagnóstico y el tiempo de intervención acordado son facturables aunque el inconveniente no pueda resolverse.
- No se cobra por el mero envío de una consulta comercial inicial. El inicio del trabajo y sus condiciones requieren aceptación previa.
- El precio cubre el alcance o tiempo indicado; trabajo adicional, repuestos, materiales, licencias y traslados no incluidos requieren presupuesto o autorización.
- La atención se confirma según disponibilidad, complejidad, modalidad y prioridad.
- Las consultas cubiertas por un plan SaaS o contrato de mantenimiento conservan las condiciones del servicio contratado.
- La recuperación de datos y otros trabajos de resultado incierto no tienen garantía de éxito; el diagnóstico tiene un alcance propio.
- Antes de continuar, informar el importe mínimo, el alcance incluido y si corresponde un anticipo. No aplicar cargos no comunicados.

La aceptación debe guardarse con la versión de condiciones y el presupuesto mostrado. Ajustar textos legales y tratamiento de datos antes del lanzamiento. No pedir contraseñas, tokens de autenticación o información sensible a través del formulario.

### 7.5 Solicitud generada — ejemplo

```text
Hola, quisiera coordinar asistencia técnica.
Solicitud: TH-000123
Servicio: Instalación de impresora
Modalidad: Remota
Prioridad: Urgente
Franja solicitada: Fuera de horario
Importe estimado aceptado: $60.000
Descripción: [detalle informado por el cliente]
Entiendo que el diagnóstico y el tiempo de intervención son arancelados.
Quedo a la espera de la confirmación de disponibilidad.
```

El ejemplo no es una reserva ni un cargo automático. El enlace de WhatsApp debe codificar correctamente el mensaje. Evitar incluir información sensible en URLs.

### 7.6 Consultoría y desarrollo

Separar consultoría profesional (asesoramiento, digitalización, evaluación de infraestructura, etc.) de soporte técnico operativo. La consultoría puede cotizarse por sesión, hora o alcance, con duración mínima configurable. El formulario de desarrollo a medida solicita tipo de negocio, necesidad, objetivo, plazo orientativo y contacto. La primera consulta comercial es gratuita; no implica una sesión de asesoramiento o diagnóstico gratuito.

## 8. Panel administrativo y modelo de datos

Mantener un panel sencillo, orientado a uso de una sola persona. La idea es centralizar información, no construir otro SaaS innecesariamente complejo.

| Entidad / módulo | Datos y funciones principales |
|---|---|
| Productos propios | Nombre, slug, descripción, logo, imágenes, URL, estado, visibilidad, orden |
| Proyectos a medida | Cliente o nombre público, necesidad, solución, estado, galería autorizada, enlaces, orden |
| Laboratorio | Título, descripción, estado de avance, galería, demo, tecnologías opcionales, orden |
| Publicaciones | Plataforma, URL, miniatura, título, fecha, vínculos opcionales a productos/proyectos/laboratorio |
| Hardware | Categoría, título, fotos, especificaciones, precio opcional, disponibilidad, orden |
| Servicios y tarifas | Servicio, precio base, alcance, modalidades, duración incluida, factores, vigencia |
| Disponibilidad | Horario, excepciones, feriados, urgencias habilitadas, pausas de atención |
| Solicitudes | ID, contacto, descripción, tipo, prioridad, presupuesto congelado, condiciones aceptadas, estado, notas |
| Configuración | Marca, enlaces, números de WhatsApp, redes, mensajes, textos y condiciones |

Estados sugeridos de solicitud: nueva, en evaluación, aceptada, programada, en curso, completada, rechazada, cancelada. Los precios históricos deben preservarse aunque se modifiquen las tarifas actuales. No guardar datos de tarjetas ni credenciales de clientes.

El administrador puede crear, editar, ocultar, ordenar y archivar registros, subir imágenes y definir qué contenido aparece en portada. Las publicaciones pueden cargarse manualmente en el MVP. El sistema de solicitudes puede iniciar con gestión interna y redirección a WhatsApp, sin pagos ni agenda automática.

## 9. Arquitectura e infraestructura

### 9.1 Separación de entornos

Mantener el servidor Vultr actual para los SaaS y sistemas comerciales críticos. Crear un VPS independiente para Thienzo y proyectos de experimentación. Alternativas: Donweb Cloud Server en Argentina, o una segunda instancia Vultr. La elección final de proveedor queda pendiente.

No compartir la base de datos de producción, secretos, usuarios del sistema, llaves de despliegue ni credenciales de almacenamiento con el entorno experimental. Enlazar los SaaS mediante URLs públicas, sin acceso directo desde la web personal a sus bases de datos.

Dentro del nuevo servidor, aislar también la página y la atención profesional de los experimentos públicos mediante usuarios separados o contenedores con permisos mínimos y límites de CPU/RAM. Un videojuego, prueba de IA u otro experimento intensivo no debería agotar los recursos del catálogo o del portal de atención. Un experimento que crezca mucho puede pasar a una instancia propia.

### 9.2 Stack orientativo

- Frontend: framework web moderno, responsive, con páginas públicas optimizadas para indexación; la elección concreta queda abierta.
- Backend: Node.js + Express (stack conocido por el titular) o equivalente justificado.
- Datos: MongoDB independiente; no reutilizar la base de producción.
- VPS: Linux, Nginx como reverse proxy y PM2 o contenedores según estrategia de aislamiento.
- DNS y TLS: Cloudflare, certificado válido en el origen, modo Full (strict) si se utiliza proxy. `.dev` exige HTTPS en navegadores.
- Imágenes y archivos: bucket R2 dedicado o espacio segregado con credenciales de alcance mínimo; no reutilizar secretos de los SaaS.
- Backups automatizados externos de base de datos y configuración; probar restauración. Monitorear disponibilidad, logs y consumo de recursos.
- No exponer MongoDB ni paneles de administración a Internet sin protección. Autenticación robusta, rate limiting, validación del servidor, control de uploads, secretos en entorno, protección contra spam, actualizaciones y mínimo privilegio.
- Calcular y validar presupuestos en servidor; no confiar en precios remitidos por el navegador.

Un punto de partida tentativo para sitio, panel y base de datos de bajo tráfico es 2 vCPU y 2 GB RAM; 4 GB ofrecen más margen si MongoDB y varias aplicaciones conviven. Dimensionar según métricas reales. No alojar cargas intensivas de juegos o IA en esa configuración sin evaluación.

Referencias de proveedores para verificar antes de contratar:
- Donweb Node.js: https://donweb.com/es-ar/cloud-nodejs-hosting
- Donweb Cloud Server: https://donweb.com/es-ar/hosting-cloud-servers-vps
- Vultr Cloud Compute: https://docs.vultr.com/product-overviews/cloud-compute
- Requisito HTTPS de .dev: https://www.registry.google/domains/dev/

## 10. Orden de implementación

### MVP — lanzamiento

1. Marca, dominio, diseño responsive y estructura de portada.
2. Productos propios, proyectos a medida, laboratorio y últimas publicaciones con contenido real.
3. Catálogo de hardware con consultas por WhatsApp.
4. Panel de administración y gestión de contenido.
5. Portal de atención, calculadora de tarifas y registro de solicitudes.
6. Separación de números de WhatsApp, mensajes automáticos de bienvenida y comunicación a clientes de software.
7. Configuración del servidor, seguridad, HTTPS y backups. Publicación cuando el contenido y los precios estén aprobados.

### Segunda etapa — solo si aporta valor

- WhatsApp Cloud API con CTA, coexistencia si es compatible y automatización de recepción.
- Calendario de citas y pagos/anticipos, si se necesita.
- Importación de publicaciones desde APIs autorizadas, si la carga manual se vuelve molesta.
- Estadísticas simples de visitas, consultas, conversiones y origen de tráfico.

Evitar hacer del sitio personal un proyecto interminable. El MVP debe funcionar y ser administrable sin depender de estas mejoras.

## 11. Criterios de aceptación

- La portada presenta las tres categorías de trabajo por separado: productos propios, proyectos a medida y laboratorio.
- Hardware y soporte informático son accesibles, pero no dominan la portada.
- Cada proyecto tiene estado real y no se exhiben trabajos pendientes como entregados.
- Desde una bienvenida de WhatsApp se puede llegar a la opción correcta sin recorrer múltiples páginas.
- El presupuesto muestra precio, alcance, recargos, condiciones y disponibilidad antes de solicitar.
- Una consulta de SaaS cubierto se deriva a su canal sin aplicar cargos técnicos generales.
- El administrador puede editar tarifas, disponibilidad, contenidos y catálogo sin desplegar código.
- El formulario no promete resolución ni reserva inmediata; requiere confirmación humana.
- Los sistemas comerciales existentes no dependen de la disponibilidad del servidor Thienzo.
- Todas las funciones principales pueden utilizarse desde celular y no requieren iniciar sesión como visitante.

## 12. Decisiones pendientes antes de lanzar

- Confirmar disponibilidad y registrar `thienzo.dev`; comprobar los usuarios de Instagram, Facebook y YouTube.
- Elegir proveedor y plan del VPS independiente.
- Definir logo, fotografía y color de acento definitivos.
- Confirmar nombres, enlaces, imágenes, permisos y estado de cada producto/proyecto.
- Definir números de WhatsApp, estrategia de transición y horarios de atención reales.
- Aprobar catálogo, tarifas en ARS, mínimos de intervención, reglas de acumulación, traslados, urgencias, anticipos y condiciones finales.
- Definir si la atención urgente se habilita inicialmente y cómo se confirma la disponibilidad.
- Aprobar textos de privacidad y condiciones de servicio; verificar requisitos comerciales y de protección de datos aplicables.
- Decidir si se integra Cloud API después del MVP, verificando condiciones oficiales de Meta.

**Instrucción final para el desarrollador:** utilizar esta especificación como base funcional y visual, mantener las categorías y jerarquías acordadas, usar datos de prueba claramente identificados durante el desarrollo y no publicar precios, dominios, números ni proyectos no confirmados. Priorizar simplicidad, administración fácil y separación de entornos por encima de agregar funcionalidades no solicitadas.
