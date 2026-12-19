# Inicio

## Registro de visitas y clics

Cuando un visitante abre Inicio, Hardware, Servicio técnico, Descargas o Presupuestador, el navegador reutiliza el UUID de `localStorage` o genera uno. El sitio envía un evento al servidor con la página abierta y, cuando se conoce, la página de origen dentro del sitio. Los parámetros `utm_*` presentes en la URL acompañan la visita y los clics de esa página.

Desde Inicio se registra un evento al seguir un enlace a cualquiera de las cuatro páginas, incluido el acceso al Presupuestador desde Laboratorio. Al abrir una ficha de producto se guarda otro evento con el nombre del producto, también si se abre desde un enlace compartido. Al seguir el enlace al sitio del producto se registra el destino. La navegación sigue de inmediato mientras se envía el evento.

Al abrir el detalle de un proyecto, un elemento de laboratorio o una publicación se registra también su nombre y sección, incluso cuando se accede mediante un enlace compartido. El panel `/archivos` muestra las aperturas por recurso y sección junto con las visitas a Inicio, para el mes anterior, el mes actual y el total. Los meses se calculan con la hora de Buenos Aires. Las aperturas de estas secciones solo están disponibles desde que se incorporó su registro; las fichas de productos incluyen los eventos anteriores.

Cada evento queda en MongoDB con la fecha y hora del servidor. Cada visita de Inicio suma al contador `visitas_inicio`. El UUID permite consultar cuántos navegadores distintos visitaron el sitio y relacionar sus acciones. Al borrar los datos del sitio, el navegador genera un UUID nuevo. El envío requiere JavaScript y conexión con el servidor.

Las visitas a Inicio y las aperturas de fichas se cuentan una vez cada 24 horas por navegador y recurso; el plazo se mide desde la última apertura contada. Cada sección y recurso tiene su propio plazo. Los eventos históricos anteriores a esta regla se conservan sin recalcular. Los demás eventos mantienen su registro habitual.

El seguimiento se limita a las páginas y acciones anteriores. Al entrar al Presupuestador solo se registra la apertura. Los datos del comercio, el catálogo y los presupuestos se guardan en el navegador.
