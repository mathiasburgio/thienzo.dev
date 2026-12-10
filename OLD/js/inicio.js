(function () {
    'use strict';

    function element(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (typeof text === 'string') node.textContent = text;
        return node;
    }
    function icon(name) {
        var node = element('i', 'fa-solid ' + name);
        node.setAttribute('aria-hidden', 'true');
        return node;
    }
    function safeUrl(value) {
        if (typeof value !== 'string' || !value.trim()) return null;
        try {
            var url = new URL(value, window.location.href);
            return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
        } catch (_) { return null; }
    }
    function externalLink(value, className, text) {
        var url = safeUrl(value);
        if (!url) return null;
        var link = element('a', className, text);
        link.href = url.href;
        if (url.origin !== window.location.origin) {
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
        }
        return link;
    }
    function mediaFor(item) {
        var media = [];
        if (safeUrl(item.image)) media.push({ type: 'image', src: item.image, alt: item.imageAlt || item.name });
        if (Array.isArray(item.media)) item.media.forEach(function (entry) {
            if (entry && (entry.type === 'image' || entry.type === 'video') && safeUrl(entry.src)) media.push(entry);
        });
        return media;
    }
    function videoEmbed(url) {
        var host = url.hostname.toLowerCase().replace(/^www\./, '');
        var id = '';
        if (host === 'youtu.be') id = url.pathname.split('/')[1];
        if (host === 'youtube.com' || host === 'm.youtube.com') {
            id = url.searchParams.get('v') || (/^\/(?:embed|shorts)\/([^/]+)/.exec(url.pathname) || [])[1];
        }
        if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) return 'https://www.youtube-nocookie.com/embed/' + id;
        if (host === 'vimeo.com' || host === 'player.vimeo.com') {
            id = (/\/(?:video\/)?(\d+)\/?$/.exec(url.pathname) || [])[1];
            if (id) return 'https://player.vimeo.com/video/' + id;
        }
        return null;
    }
    var dialog = document.getElementById('content-dialog');
    var dialogBody = document.getElementById('content-dialog-body');
    dialog.addEventListener('close', function () { dialogBody.replaceChildren(); });
    function openDetail(item, section) {
        dialogBody.replaceChildren();
        var label = item.category || (section === 'post' ? [item.source, item.format].filter(Boolean).join(' · ') : '');
        if (label) dialogBody.appendChild(element('p', 'eyebrow', label));
        var title = element('h2', 'detail-title', item.name);
        title.id = 'content-dialog-title';
        dialogBody.appendChild(title);
        if (item.description) dialogBody.appendChild(element('p', 'detail-description', item.description));
        if (item.details) dialogBody.appendChild(element('p', 'detail-extra', item.details));
        if (item.status) dialogBody.appendChild(element('p', 'detail-status', item.status));
        mediaFor(item).forEach(function (entry) {
            var url = safeUrl(entry.src);
            var figure = element('figure', 'detail-media');
            var content;
            if (entry.type === 'image') {
                content = element('img');
                content.src = url.href;
                content.alt = entry.alt || item.name;
                content.loading = 'lazy';
            } else {
                var embed = videoEmbed(url);
                if (embed) {
                    content = element('iframe');
                    content.src = embed;
                    content.title = entry.alt || 'Video de ' + item.name;
                    content.loading = 'lazy';
                    content.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
                    content.allowFullscreen = true;
                    content.referrerPolicy = 'strict-origin-when-cross-origin';
                } else {
                    content = element('video');
                    content.src = url.href;
                    content.controls = true;
                    content.preload = 'metadata';
                    content.setAttribute('aria-label', entry.alt || 'Video de ' + item.name);
                }
            }
            figure.appendChild(content);
            if (entry.caption) figure.appendChild(element('figcaption', '', entry.caption));
            dialogBody.appendChild(figure);
        });
        var link = externalLink(item.url, 'btn btn-dark detail-link', section === 'post' ? 'Ver publicación' : 'Visitar sitio');
        if (link) dialogBody.appendChild(link);
        dialog.showModal();
    }
    function contentCard(item, section) {
        var media = mediaFor(item);
        var node = element('a', 'showcase-card');
        node.href = '#content-dialog';
        node.setAttribute('aria-label', 'Ver detalles de ' + item.name);
        node.addEventListener('click', function (event) { event.preventDefault(); openDetail(item, section); });
        var art = element('div', 'showcase-art');
        var cover = media.find(function (entry) { return entry.type === 'image'; });
        if (cover) {
            var image = element('img');
            image.src = safeUrl(cover.src).href;
            image.alt = cover.alt || item.name;
            image.loading = 'lazy';
            art.appendChild(image);
        } else {
            art.appendChild(icon(media.some(function (entry) { return entry.type === 'video'; }) ? 'fa-play' : section === 'post' ? 'fa-image' : section === 'lab' ? 'fa-flask' : 'fa-code'));
        }
        if (media.some(function (entry) { return entry.type === 'video'; })) {
            var play = element('span', 'showcase-play');
            play.appendChild(icon('fa-play'));
            play.setAttribute('aria-hidden', 'true');
            art.appendChild(play);
        }
        var body = element('div', 'showcase-body');
        var label = section === 'post' ? [item.source, item.format].filter(Boolean).join(' · ') : item.category;
        if (label) body.appendChild(element('span', 'tag', label));
        body.append(element('h3', '', item.name), element('p', '', item.description));
        if (item.status) body.appendChild(element('span', 'showcase-status', item.status));
        body.appendChild(element('span', 'showcase-more', 'Ver detalles →')); 
        node.append(art, body);
        return node;
    }
    function assistance(item) {
        var row = element('article', 'hardware service-row');
        var badge = element('div', 'hw-icon');
        badge.appendChild(icon('fa-screwdriver-wrench'));
        var body = element('div');
        body.append(element('h3', '', item.name), element('p', '', item.description));
        row.append(badge, body);
        var link = externalLink(item.url, 'btn btn-light', 'Más información');
        if (link) {
            link.setAttribute('aria-label', 'Más información sobre ' + item.name);
            link.appendChild(icon('fa-arrow-right'));
            row.appendChild(link);
        }
        return row;
    }
    function loadSection(id, file, render) {
        var container = document.getElementById(id);
        fetch('/resources/data/' + file, { cache: 'no-cache' })
            .then(function (response) { if (!response.ok) throw new Error(); return response.json(); })
            .then(function (data) {
                if (!Array.isArray(data)) throw new Error();
                var items = data.filter(function (item) { return item && typeof item.name === 'string' && item.name.trim(); });
                container.replaceChildren();
                if (!items.length && id !== 'home-assistance') container.appendChild(element('p', 'content-status', 'Próximamente habrá contenido en esta sección.'));
                items.forEach(function (item) { container.appendChild(render(item)); });
            })
            .catch(function () { container.replaceChildren(element('p', 'content-status', 'No se pudo cargar esta sección. Intentá nuevamente más tarde.')); });
    }
    loadSection('home-products', 'inicio-productos.json', function (item) { return contentCard(item, 'product'); });
    loadSection('home-projects', 'inicio-proyectos.json', function (item) { return contentCard(item, 'project'); });
    loadSection('home-lab', 'inicio-laboratorio.json', function (item) { return contentCard(item, 'lab'); });
    loadSection('home-posts', 'inicio-publicaciones.json', function (item) { return contentCard(item, 'post'); });
    loadSection('home-assistance', 'inicio-asistencia.json', assistance);
}());
