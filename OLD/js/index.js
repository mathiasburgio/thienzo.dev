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

    $('#currentYear').text(new Date().getFullYear());
    setupSmoothScroll();
    setupVideoButton();

    $window.on('resize', function () {
        if ($window.width() >= 992) {
            closeMobileNavigation();
        }
    });
}(jQuery));
