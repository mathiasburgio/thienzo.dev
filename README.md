# thienzo.dev

Sitio personal y plataforma de proyectos de Mathias. Su objetivo es presentar experiencia, conocimientos y servicios profesionales; exhibir software y otros productos disponibles; y publicar proyectos propios que aporten utilidad, demuestren capacidad técnica y fortalezcan la marca personal.

El repositorio cuenta con una landing funcional y una base de Express. Las páginas internas, los proyectos independientes y parte del contenido definitivo continúan en desarrollo.

## Alcance previsto

El sitio tendrá cinco áreas principales:

1. **Inicio / landing:** resumen del perfil, servicios, software y productos.
2. **Servicios:** desarrollo de consultoría informática, gestión de servidores y redes, y programación a medida.
3. **Catálogos:** páginas para presentar el software y los productos disponibles, con detalle y una llamada a la acción clara.
4. **Proyectos propios:** aplicaciones y experiencias independientes —por ejemplo, un generador de presupuestos, un sistema de remitos o una invitación dinámica— publicadas para mostrar el trabajo y, cuando corresponda, para ser utilizadas por visitantes.
5. **Reparaciones y precios:** página independiente y compartible con tarifas, horarios y condiciones del servicio técnico.

La definición funcional completa está en [docs/ESPECIFICACION.md](docs/ESPECIFICACION.md) y la propuesta técnica en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## Tecnologías acordadas

- Backend: Node.js con Express.
- Sitio institucional: HTML, CSS y JavaScript puros.
- Librerías del sitio institucional: jQuery y Bootstrap 4.6.
- Proyectos publicados: pueden resolver su interfaz con la tecnología que mejor corresponda; no quedan limitados por el stack del sitio institucional.
- Módulos Node.js: CommonJS, según la configuración actual de `package.json`.

Bootstrap se usará como base de grilla y componentes, no como identidad visual final. La apariencia se definirá mediante estilos propios para obtener un resultado moderno, sobrio y reconocible.

## Principios del proyecto

- Separar el sitio institucional de las aplicaciones ubicadas en `proyectos/`.
- Dar a cada proyecto sus propias rutas y controladores.
- Mantener URLs legibles, contenido accesible y navegación adaptable a dispositivos móviles.
- Priorizar demostraciones reales, capturas propias y explicaciones concretas por sobre contenido genérico.
- Empezar con una arquitectura simple y agregar base de datos, autenticación, pagos o panel administrativo solamente cuando exista un requisito confirmado.

## Estado actual

- Express `5.2.1` instalado.
- Carpetas iniciales `controllers/`, `routes/`, `html/`, `js/`, `resources/` y `proyectos/` creadas.
- Landing inicial implementada en `html/index.html`, con estilos en `css/landing.css`, comportamiento en `js/index.js` y catálogo base en `resources/data/products.json`.
- Existe un servidor Express base en `index.js`; las rutas internas y controladores de negocio todavía están pendientes.

## Próximos pasos

El siguiente hito recomendado es completar el catálogo de productos, reemplazar los placeholders de redes y foto, y construir las páginas internas `productos.html` y `software.html`.
