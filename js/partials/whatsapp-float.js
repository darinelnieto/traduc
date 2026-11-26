// JS for partial: whatsapp-float
//
// El chat de Atiende ("Agente Virtual") se pinta en un Shadow DOM abierto dentro de
// <div data-agent-widget>: botón en right:20px/bottom:20px y un tooltip en right:92px.
// En móvil ese tooltip llega casi al borde izquierdo y tapa este botón, así que mientras
// el tooltip (u otra pieza del widget) se cruce con el botón de WhatsApp, este se sube.
(function () {
    var btn = document.querySelector('.wa-float');
    if (!btn) return;

    var GAP = 12;
    var shift = 0;
    var observed = null;

    function rectsOverlap(a, b) {
        return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    }

    // No se mira la opacidad: el tooltip entra con una transición y al recibir la clase .show
    // todavía está en opacity 0. Basta con que ocupe espacio en pantalla.
    function isVisible(el) {
        if (!el) return false;
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return false;
        var cs = window.getComputedStyle(el);
        return cs.display !== 'none' && cs.visibility !== 'hidden';
    }

    function update() {
        var host = document.querySelector('[data-agent-widget]');
        var root = host && host.shadowRoot;
        var needed = 0;

        if (root) {
            // Posición base del botón: offsetTop/Left de un elemento fixed no incluyen el transform
            var base = {
                left: btn.offsetLeft,
                top: btn.offsetTop,
                right: btn.offsetLeft + btn.offsetWidth,
                bottom: btn.offsetTop + btn.offsetHeight
            };

            var pieces = [root.querySelector('.tip.show'), root.querySelector('.btn')];
            var panel = root.querySelector('.panel.open');
            // El panel abierto a pantalla completa (móvil) ya queda encima de todo: no hay que esquivarlo
            if (panel && panel.getBoundingClientRect().width < window.innerWidth * 0.9) {
                pieces.push(panel);
            }

            pieces.forEach(function (el) {
                if (!isVisible(el)) return;
                var er = el.getBoundingClientRect();
                if (rectsOverlap(base, er)) {
                    needed = Math.max(needed, base.bottom - er.top + GAP);
                }
            });
        }

        if (needed !== shift) {
            shift = needed;
            btn.style.setProperty('--wa-shift', shift + 'px');
        }
    }

    function watch(host) {
        if (!host || !host.shadowRoot || observed === host) return;
        observed = host;
        new MutationObserver(function () {
            window.requestAnimationFrame(update);
        }).observe(host.shadowRoot, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
        // El tooltip tiene una transición de .25s
        update();
        window.setTimeout(update, 300);
    }

    function findWidget() {
        var host = document.querySelector('[data-agent-widget]');
        if (host) {
            watch(host);
            return true;
        }
        return false;
    }

    if (!findWidget()) {
        var bodyObserver = new MutationObserver(function () {
            if (findWidget()) bodyObserver.disconnect();
        });
        bodyObserver.observe(document.body, { childList: true });
        // El widget se carga con async: si a los 30 s no apareció, se deja de esperar
        window.setTimeout(function () { bodyObserver.disconnect(); }, 30000);
    }

    window.addEventListener('resize', function () {
        window.requestAnimationFrame(update);
    });
})();
