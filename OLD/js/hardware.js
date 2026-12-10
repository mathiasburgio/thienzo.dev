(function () {
    'use strict';

    var grid = document.getElementById('catalog-products');
    var status = document.getElementById('catalog-status');
    var currency = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });

    function element(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    function placeholder(container) {
        var icon = element('i', 'fa-solid fa-desktop');
        icon.setAttribute('aria-hidden', 'true');
        container.replaceChildren(icon);
    }

    function productCard(product) {
        var card = element('article', 'catalog-card');
        var image = element('div', 'catalog-image');
        var body = element('div', 'catalog-card-body');

        if (product.image) {
            var img = document.createElement('img');
            img.src = product.image;
            img.alt = product.imageAlt || product.name;
            img.loading = 'lazy';
            img.addEventListener('error', function () { placeholder(image); });
            image.appendChild(img);
        } else {
            placeholder(image);
        }

        body.appendChild(element('h3', '', product.name));
        if (product.description) body.appendChild(element('p', '', product.description));
        var price = typeof product.price === 'number' && product.price >= 0 ? currency.format(product.price) : 'Consultar precio';
        body.appendChild(element('strong', 'catalog-price', price));
        if (product.clarification) body.appendChild(element('p', 'catalog-clarification', product.clarification));
        card.append(image, body);
        return card;
    }

    fetch('/resources/data/hardware.json', { cache: 'no-cache' })
        .then(function (response) {
            if (!response.ok) throw new Error('No se pudo cargar el catálogo');
            return response.json();
        })
        .then(function (data) {
            if (!Array.isArray(data)) throw new Error('Formato inválido');
            var products = data.filter(function (product) {
                return product && typeof product.name === 'string' && product.name.trim();
            });
            if (!products.length) {
                status.textContent = 'Pronto vas a encontrar productos disponibles en el catálogo.';
                return;
            }
            products.forEach(function (product) { grid.appendChild(productCard(product)); });
            status.hidden = true;
        })
        .catch(function () {
            status.textContent = 'No pudimos cargar el catálogo en este momento. Por favor, intentá de nuevo más tarde.';
        });
}());
