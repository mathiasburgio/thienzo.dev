(function () {
    'use strict';
    var form = document.getElementById('files-form');
    var name = document.getElementById('name');
    var password = document.getElementById('password');
    var file = document.getElementById('file');
    var status = document.getElementById('files-status');
    var buttons = form.querySelectorAll('button');
    var maxBytes = 1024 * 1024;

    var template = document.getElementById('template-download');
    var templateNames = ['inicio-productos.json', 'inicio-proyectos.json', 'inicio-laboratorio.json', 'inicio-publicaciones.json'];
    function updateTemplate() {
        var available = templateNames.includes(name.value);
        template.hidden = !available;
        if (available) {
            template.href = '/resources/templates/' + name.value;
            template.download = name.value;
        }
    }
    name.addEventListener('change', updateTemplate);
    updateTemplate();


    file.addEventListener('change', function () {
        if (!file.files.length) return;
        var matching = Array.from(name.options).find(function (option) { return option.value === file.files[0].name; });
        if (matching) { name.value = matching.value; updateTemplate(); }
    });
    form.addEventListener('submit', async function (event) {
        event.preventDefault();
        var action = event.submitter && event.submitter.value;
        if (action !== 'subir' && action !== 'descargar') return;
        status.className = 'files-status';
        status.textContent = '';
        if (action === 'subir' && (!file.files.length || file.files[0].size > maxBytes)) {
            status.classList.add('error');
            status.textContent = 'Seleccioná un archivo JSON de hasta 1 MB.';
            return;
        }
        buttons.forEach(function (button) { button.disabled = true; });
        try {
            var request = { name: name.value, password: password.value };
            if (action === 'subir') request.content = await file.files[0].text();
            var response = await fetch('/archivos/' + action, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(request), cache: 'no-store'
            });
            if (!response.ok) {
                var result = await response.json().catch(function () { return {}; });
                throw new Error(result.error || 'No se pudo completar la operación.');
            }
            if (action === 'descargar') {
                var url = URL.createObjectURL(await response.blob());
                var link = document.createElement('a');
                link.href = url;
                link.download = name.value;
                document.body.appendChild(link);
                link.click();
                link.remove();
                setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
                status.textContent = 'La descarga comenzó.';
            } else {
                status.textContent = (await response.json()).message;
                file.value = '';
            }
            status.classList.add('success');
        } catch (error) {
            status.classList.add('error');
            status.textContent = error.message || 'No se pudo conectar con el servidor.';
        } finally {
            buttons.forEach(function (button) { button.disabled = false; });
        }
    });
}());
