# Arquitectura propuesta

## 1. Enfoque general

La aplicación se dividirá en dos capas claramente identificables:

1. **Sitio principal:** páginas institucionales y catálogos servidos por Express, desarrollados con HTML, CSS, JavaScript, jQuery y Bootstrap 4.6.
2. **Proyectos:** aplicaciones autocontenidas dentro de `proyectos/`, cada una con rutas y controladores propios y con libertad para usar el frontend apropiado para su caso.

Express será el punto de entrada único y montará tanto las rutas del sitio como los routers de cada proyecto. Esta separación permite sumar proyectos sin convertir el núcleo del sitio en un conjunto de casos especiales.

## 2. Estructura objetivo

La estructura se propone como guía para la implementación; no implica que todos los archivos deban crearse desde el primer hito.

```text
thienzo.dev/
├── app.js                         # Configuración de Express
├── index.js                       # Inicio del servidor
├── config/                        # Configuración y variables de entorno
├── controllers/                   # Controladores del sitio principal
│   ├── site.controller.js
│   ├── software.controller.js
│   ├── products.controller.js
│   └── contact.controller.js
├── routes/                        # Rutas del sitio principal
│   ├── site.routes.js
│   ├── software.routes.js
│   ├── products.routes.js
│   ├── projects.routes.js
│   └── contact.routes.js
├── html/                          # HTML del sitio principal
│   ├── pages/
│   ├── components/                # Fragmentos compartidos, si se adopta esta opción
│   └── errors/
├── css/                           # Estilos globales y por sección
├── js/                            # JavaScript del sitio principal
├── resources/                     # Recursos públicos del sitio principal
│   ├── images/
│   ├── icons/
│   ├── fonts/
│   └── data/                      # JSON público, como el catálogo inicial
├── data/                          # Contenido estructurado local, si no hay base de datos
├── middleware/                    # 404, errores, seguridad y validación
├── proyectos/
│   ├── index.js                   # Registro explícito de routers de proyectos
│   └── generador-presupuestos/
│       ├── README.md              # Objetivo, ejecución y estado del proyecto
│       ├── routes/
│       │   └── index.js
│       ├── controllers/
│       │   └── index.js
│       ├── public/                # Interfaz y recursos propios
│       ├── services/              # Lógica de negocio, cuando haga falta
│       └── data/                  # Datos propios, cuando haga falta
├── docs/
├── tests/
├── .env.example
└── package.json
```

Los estilos del sitio viven en `css/` y los datos públicos en `resources/data/`. Express publica ambos prefijos estáticos por separado.

## 3. Responsabilidades

### Rutas

Una ruta define el método HTTP y la URL, aplica validaciones o middleware específico y deriva el trabajo al controlador. No debe contener lógica de negocio extensa.

### Controladores

Un controlador interpreta la solicitud, coordina servicios o datos y produce la respuesta. Para las páginas estáticas puede resolver y enviar el HTML correspondiente. No debe concentrar acceso a datos, envío de correo y reglas complejas en una única función.

### Servicios

Se agregarán cuando exista lógica reutilizable o integración externa: generación de documentos, envío de mensajes, persistencia, pagos, etc. No es necesario crear una capa vacía antes de necesitarla.

### Contenido y datos

Mientras no se defina una base de datos, los listados de software, productos y proyectos pueden mantenerse en archivos JSON o módulos JavaScript dentro de `data/`. Esto permite renderizar catálogos consistentes sin duplicar información. La elección concreta dependerá de cómo se construyan las fichas HTML.

### Recursos públicos

El sitio principal y cada proyecto deben exponer únicamente sus carpetas públicas. Código del servidor, configuración, datos privados y documentación no se servirán como archivos estáticos.

## 4. Contrato mínimo de cada proyecto

Cada carpeta dentro de `proyectos/` debe tener, como mínimo:

- `README.md` con propósito, estado, requisitos, rutas y forma de ejecución.
- `routes/` con un router de Express exportable.
- `controllers/` con las acciones usadas por el router.
- Una separación explícita entre archivos públicos y código de servidor.

Estructura conceptual del módulo:

```js
// proyectos/generador-presupuestos/routes/index.js
const express = require('express');
const controller = require('../controllers');

const router = express.Router();
router.get('/', controller.showLanding);
router.get('/app', controller.showApp);

module.exports = router;
```

El código es ilustrativo y no se incorporará hasta comenzar la implementación.

### Convención de montaje

```text
/proyectos/generador-presupuestos
/proyectos/generador-presupuestos/app
```

Si la aplicación requiere API, debe permanecer bajo el mismo espacio de nombres:

```text
/proyectos/generador-presupuestos/api/...
```

Así se evitan rutas globales ambiguas y colisiones entre proyectos. El registro en `proyectos/index.js` será explícito: agregar una carpeta no debe publicar código automáticamente sin revisión.

## 5. Sitio institucional

### Entrega de páginas

La opción inicial más simple es que los controladores respondan con archivos HTML mediante Express y que los recursos comunes se sirvan estáticamente. No se agrega un motor de plantillas porque el requisito actual es usar HTML puro.

Header, navegación y footer presentan una decisión pendiente:

- repetir el marcado en cada página, con mejor entrega inicial pero mayor costo de mantenimiento; o
- cargar fragmentos compartidos con JavaScript/jQuery, con menor duplicación pero dependencia del cliente y consideraciones de accesibilidad/SEO.

La decisión debe tomarse al construir el primer prototipo. Si la cantidad de páginas crece, se puede evaluar una etapa de construcción estática sin cambiar la tecnología entregada al navegador.

### JavaScript

- JavaScript nativo para el comportamiento general.
- jQuery donde simplifique la interacción con Bootstrap 4.6 o el DOM.
- Archivos separados por responsabilidad; evitar un único script global creciente.
- Ningún contenido esencial debe depender exclusivamente de una animación o interacción.

### CSS

- Variables CSS para color, tipografía, espacios y bordes.
- Una capa base de identidad sobre Bootstrap.
- Componentes propios solamente cuando sean reutilizables.
- Media queries y estados de foco tratados desde el comienzo.
- Evitar sobrescrituras indiscriminadas de Bootstrap con `!important`.

## 6. Orden de middleware propuesto

1. Configuración general y cabeceras.
2. Parser de formularios/JSON cuando sea necesario.
3. Archivos estáticos del sitio principal.
4. Rutas institucionales y de catálogos.
5. Routers de proyectos registrados.
6. Ruta 404.
7. Manejador central de errores.

El formulario de contacto, si se implementa, requerirá límites de tamaño, validación de servidor, sanitización apropiada, protección contra spam y secretos mediante variables de entorno.

## 7. Configuración

La aplicación deberá leer del entorno al menos lo que finalmente corresponda a:

- Puerto y modo de ejecución.
- URL pública base.
- Servicio de correo o canal de contacto.
- Claves de servicios externos.
- Configuración de persistencia si se agrega una base de datos.

Se documentarán nombres y ejemplos sin valores sensibles en `.env.example`. El archivo `.env` real no debe versionarse.

## 8. Errores y registros

- 404 HTML para navegación normal y respuesta JSON para endpoints de API.
- Manejador central de excepciones.
- Mensajes públicos sin trazas ni información sensible.
- Registro suficiente para diagnosticar errores, sin almacenar datos personales innecesarios.
- Los errores de un proyecto no deben modificar el comportamiento de las rutas de otro.

## 9. Pruebas recomendadas

- Pruebas de rutas principales y códigos de estado.
- Pruebas unitarias para lógica de negocio de cada proyecto.
- Validación del formulario de contacto.
- Recorrido manual responsive y con teclado.
- Comprobación de enlaces, 404 y recursos faltantes.
- Prueba de humo por cada proyecto registrado.

La estrategia y herramientas de prueba se elegirán cuando exista el primer código ejecutable.

## 10. Hitos sugeridos

1. **Base técnica:** servidor Express, configuración, estáticos, 404 y manejo de errores.
2. **Sistema visual:** tipografía, color, grilla, navegación, footer y componentes esenciales.
3. **Landing:** contenido principal y adaptación responsive.
4. **Secciones internas:** perfil, servicios, software, productos y contacto.
5. **Catálogo de proyectos:** índice, ficha y contrato común de módulos.
6. **Primer proyecto:** integrar una aplicación real de punta a punta.
7. **Calidad y publicación:** accesibilidad, rendimiento, metadatos, seguridad y despliegue.

Cada hito debe quedar navegable y verificable antes de ampliar el siguiente.
