(function ($) {
    'use strict';

    var $window = $(window);
    var $navigation = $('#mainNavigation');

    function closeMobileNavigation() {
        if ($navigation.hasClass('show')) {
            $navigation.collapse('hide');
        }
    }

    function setupSmoothScroll() {
        $('a[href^="#"]').on('click', function (event) {
            var target = $(this).attr('href');
            var $target = $(target);

            if (target === '#' || !$target.length) {
                return;
            }

            event.preventDefault();
            closeMobileNavigation();

            $('html, body').stop().animate({
                scrollTop: $target.offset().top - 78
            }, 450);
        });
    }

    function setupVideoButton() {
        var $button = $('#loadMoreVideos');

        $button.on('click', function () {
            var $hiddenCards = $('#videoGrid .video-card.is-hidden');

            $hiddenCards.removeClass('is-hidden');
            $button.attr('hidden', true);
        });
    }

    function renderFeaturedProducts(products) {
        var $container = $('#featuredProducts');

        if (!products || !products.length) {
            return;
        }

        var cards = products.map(function (product) {
            return '<article class="featured-card">' +
                '<span class="featured-category">' + (product.category || 'Producto') + '</span>' +
                '<h3>' + product.name + '</h3>' +
                '<p>' + (product.description || '') + '</p>' +
                '</article>';
        }).join('');

        $container.html('<h3 class="featured-title">Productos destacados</h3><div class="featured-grid">' + cards + '</div>');
    }

    function renderProductCategories(categories) {
        var $container = $('#productCategories');

        if (!categories || !categories.length) {
            return;
        }

        var cards = categories.map(function (category) {
            return '<a class="category-card" href="/productos?categoria=' + encodeURIComponent(category.id) + '">' +
                '<span class="category-image" aria-hidden="true"><span>' + category.name + '</span></span>' +
                '<h3>' + category.name + '</h3>' +
                '</a>';
        }).join('');

        $container.html(cards);
    }

    function loadFeaturedProducts() {
        $.getJSON('/resources/data/products.json')
            .done(function (catalog) {
                renderProductCategories(catalog.categories);
                renderFeaturedProducts(catalog.featured);
            });
    }

    $('#currentYear').text(new Date().getFullYear());
    setupSmoothScroll();
    setupVideoButton();
    loadFeaturedProducts();

    $window.on('resize', function () {
        if ($window.width() >= 992) {
            closeMobileNavigation();
        }
    });
}(jQuery));
