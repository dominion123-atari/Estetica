/* =============================================================================
   Estetica Hub — shared storefront behaviour
   Load once from partials/footer.ejs on every page.
   Progressive enhancement: existing links and forms remain the fallback.
   ============================================================================= */
(function () {
    'use strict';

    var $ = function (selector, context) {
        return (context || document).querySelector(selector);
    };
    var $$ = function (selector, context) {
        return Array.prototype.slice.call((context || document).querySelectorAll(selector));
    };
    var reduceMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var icon = function (name, extraClass) {
        return '<svg class="icon ' + (extraClass || '') +
            '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
    };

    var main = $('main');
    if (main && !main.id) main.id = 'main';

    /* ------------------------------ Toasts -------------------------------- */
    var toastRegion;

    function toast(message, options) {
        options = options || {};

        if (!toastRegion) {
            toastRegion = document.createElement('div');
            toastRegion.className = 'toast-region';
            toastRegion.setAttribute('role', 'status');
            toastRegion.setAttribute('aria-live', 'polite');
            document.body.appendChild(toastRegion);
        }

        var item = document.createElement('div');
        item.className = 'toast' +
            (options.type === 'error' ? ' toast-error' : '');

        var messageNode = document.createElement('span');
        messageNode.textContent = message;

        item.innerHTML = icon(options.type === 'error' ? 'alert' : 'check');
        item.appendChild(messageNode);

        if (options.href) {
            var link = document.createElement('a');
            link.href = options.href;
            link.textContent = options.linkText || 'View';
            item.appendChild(link);
        }

        toastRegion.appendChild(item);

        while (toastRegion.children.length > 3) {
            toastRegion.removeChild(toastRegion.firstChild);
        }

        window.setTimeout(function () {
            item.classList.add('is-leaving');
            window.setTimeout(function () {
                if (item.parentNode) item.remove();
            }, 260);
        }, options.duration || 4200);
    }

    function setCartCount(count) {
        $$('[data-cart-count]').forEach(function (element) {
            element.textContent = count;
            element.setAttribute('data-empty', count <= 0 ? 'true' : 'false');
            element.classList.remove('is-bumped');
            void element.offsetWidth;
            if (!reduceMotion) element.classList.add('is-bumped');
        });
    }

    window.Estetica = {
        toast: toast,
        setCartCount: setCartCount
    };

    /* -------------------------- Header behaviour -------------------------- */
    var header = $('[data-site-header]');

    if (header) {
        var scrollPending = false;

        function updateHeader() {
            header.classList.toggle('is-scrolled', window.scrollY > 4);
            scrollPending = false;
        }

        window.addEventListener('scroll', function () {
            if (!scrollPending) {
                scrollPending = true;
                window.requestAnimationFrame(updateHeader);
            }
        }, { passive: true });

        updateHeader();
    }

    /* -------------------------- Mobile navigation ------------------------- */
    var nav = $('[data-nav]');
    var navOverlay = $('[data-nav-overlay]');
    var navToggle = $('[data-nav-toggle]');
    var drawerMedia = window.matchMedia('(max-width: 960px)');

    function setNav(open) {
        if (!nav || !navToggle) return;

        nav.classList.toggle('is-open', open);
        if (navOverlay) navOverlay.classList.toggle('is-open', open);

        navToggle.setAttribute('aria-expanded', String(open));
        navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        document.body.classList.toggle('nav-locked', open);

        if (open) {
            var first = $('a, button', nav);
            if (first) window.setTimeout(function () { first.focus(); }, 30);
        } else if (nav.contains(document.activeElement)) {
            navToggle.focus();
        }
    }

    if (nav && navToggle) {
        navToggle.addEventListener('click', function () {
            setNav(!nav.classList.contains('is-open'));
        });

        if (navOverlay) {
            navOverlay.addEventListener('click', function () {
                setNav(false);
            });
        }

        $$('[data-nav-close]').forEach(function (button) {
            button.addEventListener('click', function () { setNav(false); });
        });

        nav.addEventListener('click', function (event) {
            if (event.target.closest('a')) setNav(false);
        });

        document.addEventListener('keydown', function (event) {
            if (!nav.classList.contains('is-open')) return;

            if (event.key === 'Escape') {
                setNav(false);
                return;
            }

            if (event.key === 'Tab') {
                var focusable = $$('a, button', nav).filter(function (element) {
                    return element.offsetParent !== null;
                });

                if (!focusable.length) return;

                var first = focusable[0];
                var last = focusable[focusable.length - 1];

                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        });

        var handleDrawerBreakpoint = function () {
            if (!drawerMedia.matches) setNav(false);
        };

        if (drawerMedia.addEventListener) {
            drawerMedia.addEventListener('change', handleDrawerBreakpoint);
        } else {
            drawerMedia.addListener(handleDrawerBreakpoint);
        }
    }

    /* ----------------------------- Search --------------------------------- */
    var searchToggle = $('[data-search-toggle]');
    var searchForm = $('[data-search]');

    if (searchToggle && searchForm && header) {
        searchToggle.addEventListener('click', function () {
            var open = !header.classList.contains('search-open');
            header.classList.toggle('search-open', open);
            searchToggle.setAttribute('aria-expanded', String(open));

            if (open) {
                var searchInput = $('input', searchForm);
                if (searchInput) searchInput.focus();
            }
        });
    }

    /* ----------------------- Homepage hero carousel ----------------------- */
    (function initHeroCarousel() {
        var carousel = $('.hero-carousel');
        if (!carousel) return;

        var slides = $$('.hero-slide', carousel);
        var previousButton = $('.hero-prev', carousel);
        var nextButton = $('.hero-next', carousel);
        var dots = $$('.hero-dot', carousel);

        if (slides.length < 2) return;

        var currentIndex = slides.findIndex(function (slide) {
            return slide.classList.contains('active');
        });
        if (currentIndex < 0) currentIndex = 0;

        var timer = null;
        var interval = 5500;
        var paused = false;

        function showSlide(index) {
            currentIndex = (index + slides.length) % slides.length;

            slides.forEach(function (slide, slideIndex) {
                var active = slideIndex === currentIndex;
                slide.classList.toggle('active', active);
                slide.setAttribute('aria-hidden', String(!active));
            });

            dots.forEach(function (dot, dotIndex) {
                var active = dotIndex === currentIndex;
                dot.classList.toggle('active', active);
                dot.setAttribute('aria-pressed', String(active));
            });
        }

        function stopAutoplay() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        function startAutoplay() {
            stopAutoplay();
            if (reduceMotion || paused || document.hidden) return;

            timer = window.setInterval(function () {
                showSlide(currentIndex + 1);
            }, interval);
        }

        function goTo(index) {
            showSlide(index);
            startAutoplay();
        }

        if (previousButton) {
            previousButton.addEventListener('click', function () {
                goTo(currentIndex - 1);
            });
        }

        if (nextButton) {
            nextButton.addEventListener('click', function () {
                goTo(currentIndex + 1);
            });
        }

        dots.forEach(function (dot, index) {
            dot.addEventListener('click', function () {
                goTo(index);
            });
        });

        carousel.addEventListener('mouseenter', function () {
            paused = true;
            stopAutoplay();
        });

        carousel.addEventListener('mouseleave', function () {
            paused = false;
            startAutoplay();
        });

        carousel.addEventListener('focusin', function () {
            paused = true;
            stopAutoplay();
        });

        carousel.addEventListener('focusout', function (event) {
            if (!carousel.contains(event.relatedTarget)) {
                paused = false;
                startAutoplay();
            }
        });

        document.addEventListener('visibilitychange', startAutoplay);

        carousel.addEventListener('keydown', function (event) {
            if (event.key === 'ArrowLeft') goTo(currentIndex - 1);
            if (event.key === 'ArrowRight') goTo(currentIndex + 1);
        });

        showSlide(currentIndex);
        startAutoplay();
    })();

    /* -------------------------- Quantity controls ------------------------- */
    function syncQuantity(wrapper) {
        var input = $('input', wrapper);
        if (!input) return;

        var min = input.min !== '' ? Number(input.min) : 1;
        var max = input.max !== '' ? Number(input.max) : Infinity;
        var value = parseInt(input.value, 10) || min;
        var minus = $('[data-qty-minus]', wrapper);
        var plus = $('[data-qty-plus]', wrapper);

        if (minus) minus.disabled = value <= min;
        if (plus) plus.disabled = value >= max;
    }

    $$('[data-qty]').forEach(syncQuantity);

    document.addEventListener('click', function (event) {
        var button = event.target.closest('[data-qty-minus], [data-qty-plus]');
        if (!button) return;

        var wrapper = button.closest('[data-qty]');
        var input = wrapper && $('input', wrapper);
        if (!input) return;

        var min = input.min !== '' ? Number(input.min) : 1;
        var max = input.max !== '' ? Number(input.max) : Infinity;
        var current = parseInt(input.value, 10) || min;
        var change = button.hasAttribute('data-qty-plus') ? 1 : -1;
        var next = Math.min(max, Math.max(min, current + change));

        if (next === current) return;

        input.value = next;
        syncQuantity(wrapper);
        input.dispatchEvent(new Event('change', { bubbles: true }));
    });

    var quantityTimers = new WeakMap();

    document.addEventListener('change', function (event) {
        var input = event.target;
        if (!(input instanceof HTMLInputElement)) return;

        var wrapper = input.closest('[data-qty]');
        if (wrapper) syncQuantity(wrapper);

        if (!input.hasAttribute('data-autosubmit') || !input.form) return;

        var form = input.form;
        window.clearTimeout(quantityTimers.get(form));

        quantityTimers.set(form, window.setTimeout(function () {
            if (!input.checkValidity()) {
                input.reportValidity();
                return;
            }

            form.setAttribute('aria-busy', 'true');
            if (form.requestSubmit) form.requestSubmit();
            else form.submit();
        }, 450));
    });

        /* -------------------------- Add to cart AJAX -------------------------- */
    var cartErrors = {
        'invalid-quantity': 'Please enter a valid quantity.',
        'item-not-found': 'That item could not be found.',
        'out-of-stock': 'Sorry, that product is out of stock.'
    };

    function isAddToCartForm(form) {
        if (!(form instanceof HTMLFormElement)) return false;
        if ((form.method || '').toLowerCase() !== 'post') return false;

        try {
            return new URL(form.action, window.location.href)
                .pathname.replace(/\/$/, '') === '/cart/items';
        } catch (error) {
            return false;
        }
    }

    document.addEventListener('submit', function (event) {
        var form = event.target;
        if (event.defaultPrevented || !isAddToCartForm(form)) return;

        event.preventDefault();
        if (form.__busy) return;
        form.__busy = true;

        var button = $('button[type="submit"]', form);
        var originalButtonHtml = button ? button.innerHTML : '';

        if (button) button.classList.add('is-loading');

        function restore(delay) {
            window.setTimeout(function () {
                if (button) {
                    button.classList.remove('is-loading', 'btn-added');
                    button.innerHTML = originalButtonHtml;
                }
                form.__busy = false;
            }, delay || 0);
        }

        fetch(form.action, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: new URLSearchParams(new FormData(form)),
            credentials: 'same-origin',
            redirect: 'follow'
        }).then(function (response) {
            var destination = new URL(response.url, window.location.href);

            if (destination.pathname.indexOf('/cart') !== 0) {
                window.location.href = response.url;
                return null;
            }

            var errorCode = destination.searchParams.get('error');

            if (!response.ok || errorCode) {
                toast(cartErrors[errorCode] ||
                    'We could not add that to your cart. Please try again.',
                    { type: 'error' });
                restore();
                return null;
            }

            return response.text().then(function (html) {
                var parsed = new DOMParser().parseFromString(html, 'text/html');
                var counter = $('[data-cart-count]', parsed);

                if (counter) {
                    setCartCount(parseInt(counter.textContent, 10) || 0);
                }

                if (button) {
                    button.classList.remove('is-loading');
                    button.classList.add('btn-added');
                    button.innerHTML = icon('check', 'icon-sm') +
                        '<span>Added</span>';
                }

                toast('Added to your cart', {
                    href: '/cart',
                    linkText: 'View cart'
                });

                form.dispatchEvent(new CustomEvent('cart:added', {
                    bubbles: true
                }));

                restore(1800);
            });
        }).catch(function () {
            form.__busy = false;
            if (button) button.classList.remove('is-loading');

            // Fall back to the normal form submission if AJAX fails.
            HTMLFormElement.prototype.submit.call(form);
        });
    });

    /* -------------------------- Product gallery --------------------------- */
    document.addEventListener('click', function (event) {
        var thumbnail = event.target.closest('[data-gallery-thumb]');
        if (!thumbnail) return;

        var mainImage = $('[data-gallery-main]');
        if (!mainImage) return;

        mainImage.src = thumbnail.getAttribute('data-src');
        mainImage.alt = thumbnail.getAttribute('data-alt') || '';

        $$('[data-gallery-thumb]').forEach(function (item) {
            item.setAttribute('aria-current', String(item === thumbnail));
        });
    });

    /* ----------------------------- Quick view ----------------------------- */
    var quickViewDialog;

    function buildQuickView() {
        quickViewDialog = document.createElement('dialog');
        quickViewDialog.className = 'quickview';
        quickViewDialog.setAttribute('aria-labelledby', 'quickview-title');

        quickViewDialog.innerHTML =
            '<button type="button" class="quickview-close" aria-label="Close quick view">' +
                icon('close') +
            '</button>' +
            '<div class="quickview-body">' +
                '<div class="quickview-media"></div>' +
                '<div class="quickview-info">' +
                    '<p class="product-category" data-qv="category"></p>' +
                    '<h2 id="quickview-title" data-qv="name"></h2>' +
                    '<div class="product-price-row">' +
                        '<span class="product-price" data-qv="price"></span>' +
                        '<span class="product-old-price" data-qv="old"></span>' +
                    '</div>' +
                    '<p class="product-stock-note" data-qv="stock" hidden></p>' +
                    '<form action="/cart/items" method="POST" class="add-to-cart-form quickview-actions">' +
                        '<input type="hidden" name="productId" data-qv="id">' +
                        '<div class="qty" data-qty>' +
                            '<button type="button" data-qty-minus aria-label="Decrease quantity">' +
                                icon('minus') +
                            '</button>' +
                            '<input type="number" name="quantity" value="1" min="1" aria-label="Quantity">' +
                            '<button type="button" data-qty-plus aria-label="Increase quantity">' +
                                icon('plus') +
                            '</button>' +
                        '</div>' +
                        '<button type="submit" class="btn btn-primary">' +
                            icon('cart', 'icon-sm') + '<span>Add to cart</span>' +
                        '</button>' +
                    '</form>' +
                    '<a class="text-link" data-qv="link" href="#">View full details ' +
                        icon('arrow-right', 'icon-sm') +
                    '</a>' +
                '</div>' +
            '</div>';

        document.body.appendChild(quickViewDialog);

        $('.quickview-close', quickViewDialog).addEventListener('click', function () {
            quickViewDialog.close();
        });

        quickViewDialog.addEventListener('click', function (event) {
            if (event.target === quickViewDialog) quickViewDialog.close();
        });

        quickViewDialog.addEventListener('close', function () {
            document.body.classList.remove('nav-locked');
        });

        quickViewDialog.addEventListener('cart:added', function () {
            window.setTimeout(function () {
                if (quickViewDialog.open) quickViewDialog.close();
            }, 700);
        });
    }

    function openQuickView(button) {
        if (typeof HTMLDialogElement === 'undefined') {
            window.location.href = button.getAttribute('data-url');
            return;
        }

        if (!quickViewDialog) buildQuickView();

        function data(name) {
            return button.getAttribute('data-' + name) || '';
        }

        function field(name) {
            return $('[data-qv="' + name + '"]', quickViewDialog);
        }

        field('category').textContent = data('category');
        field('name').textContent = data('name');
        field('price').textContent = data('price');
        field('old').textContent = data('old-price');
        field('old').hidden = !data('old-price');
        field('id').value = data('id');
        field('link').href = data('url');

        var media = $('.quickview-media', quickViewDialog);
        media.textContent = '';

        if (data('image')) {
            var image = document.createElement('img');
            image.src = data('image');
            image.alt = data('name');
            media.appendChild(image);
        }

        var quantityInput = $('input[name="quantity"]', quickViewDialog);
        var stock = data('stock') === '' ? null : Number(data('stock'));

        quantityInput.value = 1;
        if (stock !== null && stock > 0) {
            quantityInput.max = stock;
        } else {
            quantityInput.removeAttribute('max');
        }

        syncQuantity($('[data-qty]', quickViewDialog));

        var stockNote = field('stock');
        stockNote.hidden = !(stock !== null && stock > 0 && stock <= 5);
        stockNote.textContent = stock ? 'Only ' + stock + ' left' : '';

        var submitButton = $('button[type="submit"]', quickViewDialog);
        submitButton.disabled = stock !== null && stock <= 0;

        document.body.classList.add('nav-locked');
        quickViewDialog.showModal();
    }

    document.addEventListener('click', function (event) {
        var button = event.target.closest('[data-quickview]');
        if (!button) return;

        event.preventDefault();
        openQuickView(button);
    });

        /* ----------------------------- Shop sorting --------------------------- */
    var sortSelect = $('[data-sort]');
    var productGrid = $('[data-product-grid]');

    if (sortSelect && productGrid) {
        var productCards = $$('[data-product-card]', productGrid);

        productCards.forEach(function (card, index) {
            card.setAttribute('data-index', index);
        });

        sortSelect.addEventListener('change', function () {
            var mode = sortSelect.value;

            var sorted = productCards.slice().sort(function (a, b) {
                if (mode === 'price-asc') {
                    return Number(a.dataset.price) - Number(b.dataset.price);
                }
                if (mode === 'price-desc') {
                    return Number(b.dataset.price) - Number(a.dataset.price);
                }
                if (mode === 'name') {
                    return (a.dataset.name || '').localeCompare(b.dataset.name || '');
                }
                return Number(a.dataset.index) - Number(b.dataset.index);
            });

            sorted.forEach(function (card) {
                productGrid.appendChild(card);
            });
        });
    }

    /* ------------------------ Double-submit protection -------------------- */
    document.addEventListener('submit', function (event) {
        var form = event.target;

        if (event.defaultPrevented ||
            !(form instanceof HTMLFormElement) ||
            !form.hasAttribute('data-prevent-double')) return;

        if (form.__submitting) {
            event.preventDefault();
            return;
        }

        form.__submitting = true;

        var button = $('button[type="submit"]:not([disabled])', form);
        if (button) button.classList.add('is-loading');
    });

    window.addEventListener('pageshow', function (event) {
        if (!event.persisted) return;

        $$('form[data-prevent-double]').forEach(function (form) {
            form.__submitting = false;
            $$('.is-loading', form).forEach(function (button) {
                button.classList.remove('is-loading');
            });
        });

        $$('form[aria-busy]').forEach(function (form) {
            form.removeAttribute('aria-busy');
        });
    });

    /* -------------------------- Section reveal ---------------------------- */
    var revealElements = $$('.reveal');

    if (revealElements.length) {
        if (reduceMotion || !('IntersectionObserver' in window)) {
            revealElements.forEach(function (element) {
                element.classList.add('is-visible');
            });
        } else {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, {
                rootMargin: '0px 0px -8% 0px',
                threshold: 0.08
            });

            revealElements.forEach(function (element) {
                observer.observe(element);
            });
        }
    }
})();