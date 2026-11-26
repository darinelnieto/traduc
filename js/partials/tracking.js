// Medición para la pauta: empuja eventos a window.dataLayer (Google Tag Manager).
// Se carga en todas las páginas (functions.php). Eventos:
//   whatsapp_click      { origen }                 clic en cualquier enlace de WhatsApp (data-origen)
//   cotizador_calculo   { paginas, tipo, total }   con debounce y una sola vez por sesión
//   cotizador_whatsapp  { paginas, tipo, total }   clic en "Enviar mi cotización por WhatsApp"
//   form_submit         { tipo }                   solo tras un envío exitoso, al cargar /gracias/
(function () {
    window.dataLayer = window.dataLayer || [];

    var WA_SELECTOR = 'a[href*="wa.me/"], a[href*="wa.link/"], a[href*="api.whatsapp.com"], a[href^="whatsapp:"]';
    var CALC_DEBOUNCE_MS = 1500;
    var CALC_SESSION_KEY = 'traduc_ev_cotizador_calculo';
    var SUBMIT_KEY = 'traduc_form_submit';

    function push(data) {
        window.dataLayer.push(data);
    }

    function sessionGet(key) {
        try { return sessionStorage.getItem(key); } catch (e) { return null; }
    }

    function sessionSet(key, value) {
        try { sessionStorage.setItem(key, value); } catch (e) {}
    }

    function sessionRemove(key) {
        try { sessionStorage.removeItem(key); } catch (e) {}
    }

    // Enlaces de WhatsApp que vienen de ACF (cta-band, panel de contacto, footer…) no traen
    // data-origen: se deduce de la sección donde están.
    function inferOrigin(link) {
        if (link.closest('.wa-float')) return 'flotante';
        if (link.closest('#cotizador')) return 'cotizador';
        if (link.closest('#inicio, .hero-partial-b94fa3, .global-hero-partial-549988')) return 'hero';
        if (link.closest('#servicios')) return 'servicios';
        if (link.closest('#footer-wrapper')) return 'footer';
        if (link.closest('#contacto')) return 'contacto';
        if (link.closest('.cta-band-partial-df6c65, .flexible-cta-band-partial-f9847c')) return 'cta-band';
        return 'contenido';
    }

    function tagWhatsAppLinks() {
        document.querySelectorAll(WA_SELECTOR).forEach(function (link) {
            if (!link.getAttribute('data-track')) link.setAttribute('data-track', 'whatsapp');
            if (!link.getAttribute('data-origen')) link.setAttribute('data-origen', inferOrigin(link));
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', tagWhatsAppLinks);
    } else {
        tagWhatsAppLinks();
    }

    // whatsapp_click
    document.addEventListener('click', function (e) {
        var link = e.target.closest && e.target.closest('[data-track="whatsapp"], ' + WA_SELECTOR);
        if (!link) return;
        var origen = link.getAttribute('data-origen') || inferOrigin(link);
        push({ event: 'whatsapp_click', origen: origen });
    }, true);

    // cotizador_calculo: espera a que la persona deje de escribir y se envía una sola vez por sesión
    var calcTimer = null;
    var pendingCalc = null;

    function flushCalc() {
        if (calcTimer) {
            clearTimeout(calcTimer);
            calcTimer = null;
        }
        if (!pendingCalc || sessionGet(CALC_SESSION_KEY)) {
            pendingCalc = null;
            return;
        }
        sessionSet(CALC_SESSION_KEY, '1');
        push({ event: 'cotizador_calculo', paginas: pendingCalc.paginas, tipo: pendingCalc.tipo, total: pendingCalc.total });
        pendingCalc = null;
    }

    document.addEventListener('traduc:cotizador_calculo', function (e) {
        if (sessionGet(CALC_SESSION_KEY) || !e.detail) return;
        pendingCalc = e.detail;
        if (calcTimer) clearTimeout(calcTimer);
        calcTimer = setTimeout(flushCalc, CALC_DEBOUNCE_MS);
    });

    // Si hace clic en un botón del cotizador antes de que termine el debounce, el cálculo va primero
    document.addEventListener('traduc:cotizador_whatsapp', function (e) {
        flushCalc();
        var d = e.detail || {};
        push({ event: 'cotizador_whatsapp', paginas: d.paginas, tipo: d.tipo, total: d.total });
    });
    document.addEventListener('traduc:cotizacion', flushCalc);

    // form_submit: contact.js deja la marca solo cuando HubSpot respondió bien y redirige a /gracias/.
    // Visitar /gracias/ directamente no cuenta como envío.
    var submitted = sessionGet(SUBMIT_KEY);
    if (submitted) {
        sessionRemove(SUBMIT_KEY);
        var tipo = '';
        try { tipo = (JSON.parse(submitted) || {}).tipo || ''; } catch (err) {}
        push({ event: 'form_submit', tipo: tipo });
    }
})();
