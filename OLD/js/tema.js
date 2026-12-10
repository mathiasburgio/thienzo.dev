(function () {
    'use strict';
    var key = 'thienzo-theme';
    var theme = 'light';
    try { if (localStorage.getItem(key) === 'dark') theme = 'dark'; } catch (_) {}
    function apply(value) {
        document.documentElement.dataset.theme = value;
        var toggle = document.getElementById('dark-mode');
        if (toggle) toggle.checked = value === 'dark';
    }
    apply(theme);
    document.addEventListener('DOMContentLoaded', function () {
        var toggle = document.getElementById('dark-mode');
        apply(document.documentElement.dataset.theme);
        if (toggle) toggle.addEventListener('change', function () {
            var value = toggle.checked ? 'dark' : 'light';
            apply(value);
            try { localStorage.setItem(key, value); } catch (_) {}
        });
    });
    window.addEventListener('storage', function (event) {
        if (event.key === key) apply(event.newValue === 'dark' ? 'dark' : 'light');
    });
}());
