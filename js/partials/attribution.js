// Origen de la visita para saber qué contacto vino de la pauta (Meta / Google).
// Corre en todas las páginas: al entrar al sitio lee utm_source, utm_medium, utm_campaign,
// gclid y fbclid de la URL y los guarda en sessionStorage junto con la página de entrada.
// Si en la misma sesión llega otra visita con parámetros de campaña, se reemplazan
// (último clic de pauta). El formulario (contact.js) los envía con cada solicitud.
(function () {
    var KEY = 'traduc_attribution';
    var PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'gclid', 'fbclid'];

    var stored = null;
    try {
        stored = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    } catch (e) {}

    var found = {};
    var hasCampaign = false;
    try {
        var params = new URLSearchParams(window.location.search);
        PARAMS.forEach(function (p) {
            var value = params.get(p);
            if (value) {
                found[p] = value.slice(0, 250);
                hasCampaign = true;
            }
        });
    } catch (e) {}

    if (hasCampaign || !stored) {
        stored = found;
        stored.landing_page = window.location.origin + window.location.pathname + window.location.search;
        stored.referrer = document.referrer || '';
        try {
            sessionStorage.setItem(KEY, JSON.stringify(stored));
        } catch (e) {}
    }

    window.traducAttribution = {
        get: function () {
            return stored;
        }
    };
})();
