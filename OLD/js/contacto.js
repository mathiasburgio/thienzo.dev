(function () {
    'use strict';

    var dialog = document.getElementById('contact-dialog');
    if (!dialog || typeof dialog.showModal !== 'function') return;

    function openContact(event) {
        event.preventDefault();
        var mobileMenu = document.querySelector('.mobile-nav');
        if (mobileMenu) mobileMenu.open = false;
        if (!dialog.open) dialog.showModal();
    }

    document.querySelectorAll('a[href="#contacto"], [data-contact-dialog]').forEach(function (link) {
        link.addEventListener('click', openContact);
    });

    if (window.location.hash === '#contacto') dialog.showModal();
}());
