// JS for partial: cotizador
//
// Calcula en vivo subtotal, descuento y total. Tarifa, umbrales y porcentajes llegan
// desde ACF en data-config. Eventos que emite (los escucha tracking.js y contact.js):
//   traduc:cotizador_calculo   { paginas, tipo, total }  cada vez que la persona cambia algo
//   traduc:cotizador_whatsapp  { paginas, tipo, total }  clic en "Enviar mi cotización por WhatsApp"
//   traduc:cotizacion          { paginas, tipo, total }  clic en "Prefiero que me contacten"
(function () {
    var root = document.getElementById('cotizador');
    if (!root) return;

    var cfg = {};
    try {
        cfg = JSON.parse(root.getAttribute('data-config') || '{}');
    } catch (e) {}

    function num(value, fallback) {
        var n = parseFloat(value);
        return isFinite(n) ? n : fallback;
    }

    var RATE = num(cfg.rate, 45000);
    var T1 = num(cfg.t1, 50);
    var P1 = num(cfg.p1, 5);
    var T2 = num(cfg.t2, 100);
    var P2 = num(cfg.p2, 10);
    var WA_NUMBER = String(cfg.waNumber || '573123053049').replace(/\D+/g, '');
    var WA_TEMPLATE = cfg.waTemplate || 'Hola, coticé en la web: {N} páginas, {tipo}, total aprox. {total}. Quiero confirmar.';
    var MAX_PAGES = 100000;
    var STORAGE_KEY = 'traduc_cotizacion';

    var pagesEl = root.querySelector('#cotizador-paginas');
    var typeEl = root.querySelector('#cotizador-tipo');
    var waBtn = root.querySelector('.cotizador__btn--wa');
    var formBtn = root.querySelector('.cotizador__btn--form');
    var out = {
        subtotal: root.querySelector('[data-out="subtotal"]'),
        pct: root.querySelector('[data-out="pct"]'),
        discount: root.querySelector('[data-out="discount"]'),
        total: root.querySelector('[data-out="total"]')
    };
    if (!pagesEl || !typeEl) return;

    var numberFormat = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });

    // Formato "$ 1.234.567" (espacio normal, sin decimales)
    function money(n) {
        return '$ ' + numberFormat.format(Math.round(n));
    }

    // Descuento por volumen: "más de T1" páginas → P1 %, "más de T2" páginas → P2 %
    function calc(pages) {
        var subtotal = pages * RATE;
        var pct = pages > T2 ? P2 : (pages > T1 ? P1 : 0);
        var discount = Math.round(subtotal * pct / 100);
        return { paginas: pages, subtotal: subtotal, pct: pct, discount: discount, total: subtotal - discount };
    }

    function readPages() {
        var raw = String(pagesEl.value || '').trim();
        if (!/^\d+$/.test(raw)) {
            // Acepta "2.0" o "2,0" pero no decimales reales ni negativos
            var parsed = parseFloat(raw.replace(',', '.'));
            if (!isFinite(parsed) || parsed < 1 || Math.floor(parsed) !== parsed) return null;
            raw = String(parsed);
        }
        var n = parseInt(raw, 10);
        if (!isFinite(n) || n < 1) return null;
        return Math.min(n, MAX_PAGES);
    }

    function buildMessage(q, tipo) {
        var template = q.paginas === 1 ? WA_TEMPLATE.replace('{N} páginas', '{N} página') : WA_TEMPLATE;
        return template
            .replace(/\{N\}/g, String(q.paginas))
            .replace(/\{tipo\}/g, tipo)
            .replace(/\{total\}/g, money(q.total));
    }

    function emit(name, detail) {
        var evt;
        try {
            evt = new CustomEvent(name, { detail: detail });
        } catch (e) {
            evt = document.createEvent('CustomEvent');
            evt.initCustomEvent(name, false, false, detail);
        }
        document.dispatchEvent(evt);
    }

    var current = null;

    function render(fromUser) {
        var pages = readPages();
        root.classList.toggle('is-invalid', pages === null);
        pagesEl.setAttribute('aria-invalid', pages === null ? 'true' : 'false');
        if (pages === null) {
            current = null;
            return;
        }

        var q = calc(pages);
        var tipo = typeEl.value;
        if (out.subtotal) out.subtotal.textContent = money(q.subtotal);
        if (out.pct) out.pct.textContent = '(' + q.pct + ' %)';
        if (out.discount) out.discount.textContent = q.discount > 0 ? '− ' + money(q.discount) : money(0);
        if (out.total) out.total.textContent = money(q.total);
        root.classList.toggle('has-discount', q.pct > 0);

        if (waBtn) {
            waBtn.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(buildMessage(q, tipo));
        }

        current = { paginas: q.paginas, tipo: tipo, total: q.total };
        if (fromUser) emit('traduc:cotizador_calculo', current);
    }

    pagesEl.addEventListener('input', function () { render(true); });
    typeEl.addEventListener('change', function () { render(true); });
    // Al salir del campo se deja un entero válido (mínimo 1)
    pagesEl.addEventListener('blur', function () {
        var pages = readPages();
        pagesEl.value = pages === null ? 1 : pages;
        render(pages === null);
    });

    if (waBtn) {
        waBtn.addEventListener('click', function (e) {
            if (!current) {
                e.preventDefault();
                pagesEl.focus();
                return;
            }
            emit('traduc:cotizador_whatsapp', current);
        });
    }

    if (formBtn) {
        formBtn.addEventListener('click', function (e) {
            if (!current) {
                e.preventDefault();
                pagesEl.focus();
                return;
            }
            try {
                sessionStorage.setItem(STORAGE_KEY, JSON.stringify(current));
            } catch (err) {}
            // contact.js llena páginas y tipo en el formulario; el ancla #contacto hace el scroll suave
            emit('traduc:cotizacion', current);
        });
    }

    // Expuesto para pruebas desde la consola: traducCotizador.calc(51)
    window.traducCotizador = { calc: calc, money: money };

    render(false);
})();
