# Especificación funcional

## 1. Visión

`thienzo.dev` será al mismo tiempo una presentación profesional, un catálogo comercial y un punto de acceso a proyectos propios. El sitio debe permitir que una persona entienda rápidamente quién es Mathias, qué problemas puede resolver, qué ofrece y qué ha construido.

No se busca solamente un portfolio estático. La carpeta `proyectos/` alojará pequeñas aplicaciones o experiencias utilizables, cada una con identidad y lógica propias, conectadas por la marca principal.

## 2. Objetivos

- Presentar el perfil profesional, conocimientos y experiencia de forma creíble y concreta.
- Generar consultas por servicios de tecnología.
- Dar visibilidad al software disponible para venta o contratación.
- Mostrar productos disponibles y facilitar el contacto o la compra según se defina.
- Publicar herramientas y proyectos que demuestren capacidades reales.
- Construir una marca personal consistente y fácil de recordar.

## 3. Públicos principales

- Personas o empresas que necesitan consultoría informática.
- Clientes que requieren administración de servidores, redes o infraestructura.
- Personas o empresas que buscan una solución de software a medida.
- Potenciales compradores de software o productos publicados.
- Visitantes que llegan a utilizar o conocer alguno de los proyectos gratuitos.
- Colegas, reclutadores o potenciales socios que desean evaluar experiencia y trabajos realizados.

## 4. Mapa de contenidos

### 4.1 Inicio

La landing debe responder, en este orden aproximado:

1. **Quién soy y qué hago:** una presentación breve, humana y específica.
2. **Cómo puedo ayudar:** acceso a consultoría, servidores y redes, y programación a medida.
3. **Qué sé hacer:** tecnologías, áreas de conocimiento y fortalezas, acompañadas por evidencia cuando sea posible.
4. **Software disponible:** selección breve con acceso al catálogo completo.
5. **Productos disponibles:** selección breve con acceso al catálogo completo.
6. **Proyectos destacados:** aplicaciones propias con captura, propósito, estado y acceso.
7. **Contacto:** una llamada a la acción principal y medios de contacto.

La landing resume; las páginas internas desarrollan cada tema. No debe intentar contener toda la información del sitio.

### 4.2 Perfil y conocimientos

Contenido sugerido:

- Presentación y enfoque de trabajo.
- Experiencia relevante.
- Áreas técnicas dominadas.
- Tecnologías y herramientas.
- Forma de trabajo y valores profesionales.
- Resultados, casos o referencias cuando estén disponibles.

Las listas de tecnologías deberían aportar contexto: qué se hizo con cada una o en qué tipo de problemas se aplica. Una nube de logos sin explicación no debe ser el contenido principal.

### 4.3 Servicios

#### Consultoría informática

- Diagnóstico de necesidades y problemas.
- Recomendaciones técnicas y planes de mejora.
- Acompañamiento en decisiones de infraestructura o software.
- Alcance, modalidad de trabajo y forma de iniciar una consulta.

#### Gestión de servidores y redes

- Administración, configuración y mantenimiento.
- Monitoreo, copias de seguridad y continuidad.
- Redes, conectividad y resolución de incidentes.
- Seguridad básica y buenas prácticas, sin prometer alcances que aún no estén definidos.

#### Programación a medida

- Relevamiento del problema.
- Diseño y construcción de soluciones específicas.
- Integraciones, automatizaciones y mantenimiento.
- Proceso de trabajo: consulta, diagnóstico, propuesta, desarrollo, entrega y soporte.

Cada servicio debe incluir el problema que resuelve, para quién es, ejemplos, alcance orientativo y una llamada a la acción. Los precios pueden mostrarse o cotizarse de forma personalizada según se decida.

### 4.4 Software en venta

Debe existir un listado y una ficha por solución. Cada ficha debería contemplar:

- Nombre y resumen.
- Problema que resuelve y público objetivo.
- Funciones principales.
- Capturas o demostración.
- Requisitos y modalidad de instalación/uso.
- Tipo de licencia, precio o mecanismo de cotización.
- Soporte y actualizaciones.
- Estado de disponibilidad.
- Acción para comprar, solicitar una demo o consultar.

En la primera versión puede funcionar como catálogo con contacto. Carrito, pagos, licencias automáticas y entrega digital quedan fuera del alcance hasta ser confirmados.

### 4.5 Productos en venta

Debe existir un listado y una ficha por producto, con:

- Nombre, descripción y fotografías propias.
- Precio o consulta.
- Disponibilidad o stock si corresponde.
- Variantes y características.
- Condiciones de entrega o retiro.
- Acción para comprar o consultar.

La naturaleza de estos productos todavía debe definirse. No se presupone que sean físicos ni que requieran comercio electrónico.

### 4.6 Proyectos propios

Esta sección funciona como portfolio activo. Cada proyecto debe contar con una presentación mínima:

- Nombre y descripción corta.
- Necesidad u origen del proyecto.
- Funciones principales.
- Estado: prototipo, activo, demostración, archivado, etc.
- Tecnologías usadas.
- Captura o vista previa.
- Acceso a la aplicación cuando esté publicada.
- Código fuente o repositorio solamente si se decide hacerlo público.
- Condiciones de uso y tratamiento de datos cuando corresponda.

Ejemplos iniciales mencionados:

- Generador de presupuestos.
- Generador o sistema de remitos.
- Invitación de cumpleaños dinámica.

Un proyecto puede ser una demostración, una herramienta gratuita, un producto potencial o una pieza experimental. Esa condición debe indicarse con claridad para no confundirlo con el software comercial.

### 4.7 Precios y condiciones

La página independiente `reparaciones.html` publica los precios de diagnóstico, mantenimiento, consultoría general y consultoría especializada. No aparece en la navegación de la landing y está pensada para compartirse directamente con clientes. También deja explícito que:

- Los diagnósticos, las conexiones remotas y los asesoramientos son servicios pagos.
- La visita presencial se cobra además del trabajo realizado.
- Los precios están expresados en pesos argentinos.
- Los valores publicados corresponden al horario habitual de atención.
- Los trabajos fuera de horario llevan un recargo informado y aceptado antes de comenzar.
- Las licencias comerciales, repuestos y componentes se cobran aparte cuando se indica.

### 4.8 Contacto

La acción principal del sitio debe ser fácil de encontrar. Como mínimo se necesita definir:

- Canal o canales de contacto.
- Datos solicitados al visitante.
- Motivo de consulta: servicios, software, productos, proyecto u otro.
- Mensaje de confirmación y tratamiento de errores.
- Medidas contra spam si se usa formulario.
- Aviso de privacidad si se almacenan o envían datos personales.

## 5. Navegación y URLs propuestas

La convención final se validará antes de implementar. Como base:

| Área | URL propuesta | Propósito |
| --- | --- | --- |
| Inicio | `/` | Resumen general y accesos principales |
| Reparaciones y precios | `/reparaciones.html` | Tarifas y condiciones de atención para compartir |
| Perfil | `/sobre-mi` | Perfil, experiencia y conocimientos |
| Servicios | `/servicios` | Resumen de servicios |
| Consultoría | `/servicios/consultoria-informatica` | Detalle del servicio |
| Servidores y redes | `/servicios/servidores-y-redes` | Detalle del servicio |
| Desarrollo | `/servicios/programacion-a-medida` | Detalle del servicio |
| Software | `/software` | Catálogo de software comercial |
| Ficha de software | `/software/:slug` | Detalle de una solución |
| Productos | `/productos` | Catálogo de productos |
| Ficha de producto | `/productos/:slug` | Detalle de un producto |
| Proyectos | `/proyectos` | Índice de proyectos propios |
| Proyecto | `/proyectos/:slug` | Presentación del proyecto |
| Aplicación de proyecto | `/proyectos/:slug/app` | Experiencia o herramienta utilizable, si aplica |
| Contacto | `/contacto` | Formulario y canales de contacto |

`slug` representa un identificador legible, por ejemplo `generador-presupuestos`. Los proyectos con rutas internas propias se montarán bajo su prefijo para evitar colisiones.

## 6. Dirección visual

La interfaz debe ser moderna, sobria y distintiva, sin depender de los patrones visuales repetidos en sitios generados automáticamente.

### Criterios

- Base cromática neutra con un único color de acento reconocible.
- Tipografía muy legible, con jerarquías claras y detalles editoriales.
- Composición con aire y ritmo, usando asimetría controlada cuando aporte identidad.
- Bordes, separadores y superficies discretas; evitar una colección uniforme de tarjetas redondeadas.
- Fotografías, capturas y diagramas reales como evidencia del trabajo.
- Animación breve y funcional, respetando la preferencia de movimiento reducido.
- Textos concretos y personales; evitar frases vacías, cifras inventadas y testimonios ficticios.
- Bootstrap 4.6 como soporte técnico de grilla, responsive y componentes, con una capa visual propia que no conserve su apariencia predeterminada.

### Patrones a evitar

- Gradientes llamativos sin relación con la identidad.
- Hero genérico con texto a la izquierda y una ilustración tecnológica intercambiable a la derecha.
- Exceso de tarjetas idénticas, sombras profundas, iconos genéricos o efectos de vidrio.
- Barras de porcentaje arbitrarias para representar conocimientos.
- Animaciones que retrasen la lectura o navegación.
- Imágenes de stock que no representen el trabajo real.

## 7. Requisitos de calidad

- Diseño adaptable desde móviles hasta escritorio.
- Navegación operable con teclado y foco visible.
- HTML semántico, textos alternativos y contraste suficiente.
- Carga progresiva y recursos optimizados.
- Metadatos básicos por página para buscadores y redes sociales.
- URLs y títulos consistentes.
- Página 404 útil y manejo de errores del servidor.
- Dependencias del navegador versionadas y cargadas de forma segura.
- Validación en cliente para comodidad y en servidor para seguridad.
- Ninguna credencial o dato sensible dentro del repositorio.

## 8. Fuera de alcance hasta confirmación

- Registro e inicio de sesión.
- Panel administrativo.
- Base de datos.
- Carrito y pasarela de pagos.
- Emisión automática de licencias.
- Gestión de inventario.
- Envíos y logística.
- Blog, newsletter o comentarios.
- Analítica, cookies no esenciales o integraciones publicitarias.
- Infraestructura final de despliegue.
