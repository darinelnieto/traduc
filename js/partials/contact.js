// JS for partial: contact (home) y flexible_contact (páginas flexibles)
//
// Cómo se envía: el formulario corto (partials/globals/quote-form.php) se manda directo a la
// API de formularios de HubSpot (v3: api.hsforms.com/submissions/v3/integration/submit).
// El embed de HubSpot se sigue cargando oculto SOLO para leer la definición del formulario
// (qué campos existen, cuáles son obligatorios y qué opciones aceptan sus selects), así el
// envío se adapta si cambian el formulario en HubSpot.
//
// Eventos:
//   escucha traduc:cotizacion { paginas, tipo }  → llena páginas y tipo (lo emite cotizador.js)
//   deja en sessionStorage "traduc_form_submit" { tipo } al enviar bien; tracking.js empuja
//   form_submit al cargar /gracias/.

(function () {
    var ATTRIBUTION_KEY = 'traduc_attribution';
    var QUOTE_KEY = 'traduc_cotizacion';
    var SUBMIT_KEY = 'traduc_form_submit';
    var ATTRIBUTION_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'gclid', 'fbclid'];

    // Definición del formulario actual en HubSpot (por si el embed no carga, p. ej. con bloqueadores).
    var FALLBACK_DEFINITION = {
        firstname: { type: 'text', required: true, options: null },
        email: { type: 'email', required: true, options: null },
        phone: { type: 'tel', required: false, options: null },
        sector: { type: 'select', required: true, options: null },
        tipo_de_documento: { type: 'select', required: true, options: null },
        describe_brevemente_tu_documento: { type: 'textarea', required: true, options: null }
    };

    var PHONE_FIELDS = ['phone', 'mobilephone', 'whatsapp', 'numero_de_whatsapp'];
    var PAGES_FIELDS = ['numero_de_paginas', 'numero_paginas', 'paginas', 'pages'];
    var ORIGIN_FIELDS = ['pagina_origen', 'landing_page', 'pagina_de_origen'];

    function storageGet(key) {
        try {
            var raw = sessionStorage.getItem(key);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function storageSet(key, value) {
        try {
            sessionStorage.setItem(key, JSON.stringify(value));
        } catch (e) {}
    }

    // Origen de la visita: lo guarda attribution.js al entrar al sitio; si no corrió, se toma de la URL.
    function getAttribution() {
        var data = storageGet(ATTRIBUTION_KEY);
        if (data) return data;
        data = { landing_page: window.location.origin + window.location.pathname + window.location.search, referrer: document.referrer || '' };
        try {
            var params = new URLSearchParams(window.location.search);
            ATTRIBUTION_PARAMS.forEach(function (p) {
                if (params.get(p)) data[p] = params.get(p);
            });
        } catch (e) {}
        storageSet(ATTRIBUTION_KEY, data);
        return data;
    }

    function getCookie(name) {
        var escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        var match = document.cookie.match(new RegExp('(?:^|; )' + escaped + '=([^;]*)'));
        return match ? decodeURIComponent(match[1]) : '';
    }

    function parseJSONAttr(el, attr, fallback) {
        try {
            return JSON.parse(el.getAttribute(attr) || '') || fallback;
        } catch (e) {
            return fallback;
        }
    }

    function loadHubSpotScript() {
        if (window.hbspt && window.hbspt.forms) return Promise.resolve();

        var existing = document.querySelector('script[data-hubspot-embed="1"]');
        if (existing) {
            return new Promise(function (resolve) {
                existing.addEventListener('load', resolve, { once: true });
                if (window.hbspt && window.hbspt.forms) resolve();
            });
        }

        return new Promise(function (resolve, reject) {
            var script = document.createElement('script');
            script.src = 'https://js.hsforms.net/forms/embed/v2.js';
            script.async = true;
            script.defer = true;
            script.dataset.hubspotEmbed = '1';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    // Lee del embed oculto de HubSpot los campos (incluidos los ocultos), si son obligatorios
    // y las opciones de los selects.
    function readHubSpotDefinition(sourceForm) {
        var def = {};
        sourceForm.querySelectorAll('input[name], select[name], textarea[name]').forEach(function (input) {
            var name = input.name;
            if (!name || name.indexOf('hs_') === 0 || input.type === 'submit') return;
            var wrap = input.closest('.hs-form-field');
            var type = input.tagName.toLowerCase() === 'select' ? 'select'
                : (input.tagName.toLowerCase() === 'textarea' ? 'textarea' : input.type);
            var options = null;
            if (type === 'select') {
                options = [];
                input.querySelectorAll('option').forEach(function (opt) {
                    if (opt.value) options.push(opt.value);
                });
            }
            if (type === 'radio' || type === 'checkbox') {
                options = def[name] && def[name].options ? def[name].options : [];
                options.push(input.value);
            }
            def[name] = {
                type: type,
                required: !!input.required || !!(wrap && wrap.querySelector('.hs-form-required')),
                options: options
            };
        });
        return Object.keys(def).length ? def : null;
    }

    function firstExisting(def, names) {
        for (var i = 0; i < names.length; i++) {
            if (def[names[i]]) return names[i];
        }
        return null;
    }

    // Si HubSpot tiene opciones fijas, solo se envía un valor que exista (si no, "Otro" si existe).
    function pickOption(field, value) {
        if (!field || !field.options || !field.options.length || !value) return value;
        if (field.options.indexOf(value) !== -1) return value;
        var lower = value.toLowerCase();
        for (var i = 0; i < field.options.length; i++) {
            if (field.options[i].toLowerCase() === lower) return field.options[i];
        }
        return field.options.indexOf('Otro') !== -1 ? 'Otro' : null;
    }

    function formatMoney(n) {
        return '$ ' + new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(Math.round(n));
    }

    function buildSummary(data, attribution, quote) {
        var lines = [
            'Solicitud desde el formulario corto de la web.',
            'Tipo de documento: ' + (data.tipo || 'no indicado'),
            'Número de páginas: ' + (data.paginas || 'no indicado'),
            'WhatsApp: ' + data.whatsapp
        ];
        if (quote && quote.total && String(quote.paginas) === String(data.paginas)) {
            lines.push('Total aproximado del cotizador: ' + formatMoney(quote.total));
        }
        var origin = ATTRIBUTION_PARAMS
            .filter(function (p) { return attribution[p]; })
            .map(function (p) { return p + '=' + attribution[p]; });
        lines.push('Origen: ' + (origin.length ? origin.join(', ') : 'sin parámetros de campaña'));
        if (attribution.referrer) lines.push('Referente: ' + attribution.referrer);
        lines.push('Página de entrada: ' + (attribution.landing_page || ''));
        lines.push('Página del formulario: ' + window.location.href);
        return lines.join('\n');
    }

    function buildPayload(form, def, typeMap) {
        var get = function (name) {
            var el = form.elements[name];
            return el ? String(el.value || '').trim() : '';
        };
        var data = {
            nombre: get('nombre'),
            whatsapp: get('whatsapp'),
            correo: get('correo'),
            tipo: get('tipo'),
            paginas: get('paginas')
        };
        var attribution = getAttribution();
        var quote = storageGet(QUOTE_KEY);
        var mapped = typeMap[data.tipo] || {};
        var fields = [];
        var used = {};

        function add(name, value) {
            if (!name || used[name] || value === null || value === undefined || value === '') return;
            if (!def[name]) return; // HubSpot rechaza campos que no están en su formulario
            used[name] = true;
            fields.push({ name: name, value: String(value) });
        }

        add('firstname', data.nombre);
        add(firstExisting(def, PHONE_FIELDS), data.whatsapp);
        add('email', data.correo);
        add('tipo_de_documento', pickOption(def.tipo_de_documento, mapped.tipo || data.tipo));
        add('sector', pickOption(def.sector, mapped.sector || ''));
        add(firstExisting(def, PAGES_FIELDS), data.paginas);
        ATTRIBUTION_PARAMS.forEach(function (p) { add(p, attribution[p]); });
        add(firstExisting(def, ORIGIN_FIELDS), attribution.landing_page);

        // El resumen (con el origen de la pauta) va en el campo de texto largo del formulario
        var summary = buildSummary(data, attribution, quote);
        Object.keys(def).forEach(function (name) {
            if (def[name].type === 'textarea') add(name, summary);
        });
        // Cualquier otro campo obligatorio que el formulario corto no pide (p. ej. un tipo nuevo
        // sin equivalencia en ACF): texto → "No indicado"; select → la equivalencia de "Otro",
        // la opción "Otro" o la última opción, para que HubSpot no rechace el envío.
        var otherMap = typeMap.Otro || {};
        Object.keys(def).forEach(function (name) {
            var field = def[name];
            if (!field.required || used[name]) return;
            if (field.type === 'text' || field.type === 'textarea') {
                add(name, 'No indicado (formulario corto)');
            } else if (field.options && field.options.length) {
                var preferred = name === 'sector' ? otherMap.sector : (name === 'tipo_de_documento' ? otherMap.tipo : '');
                add(name, pickOption(field, preferred || 'Otro') || field.options[field.options.length - 1]);
            }
        });

        var context = { pageUri: window.location.href, pageName: document.title };
        var hutk = getCookie('hubspotutk');
        if (hutk) context.hutk = hutk;

        return { payload: { fields: fields, context: context }, data: data };
    }

    function getHubSpotErrorMessage(errorData, fallback) {
        if (!errorData) return fallback;
        if (typeof errorData === 'string') return errorData;
        if (Array.isArray(errorData.errors) && errorData.errors.length > 0) {
            var first = errorData.errors[0];
            if (first && first.message) return first.message;
        }
        if (errorData.message) return errorData.message;
        return fallback;
    }

    // El correo sigue al formulario de HubSpot: si allá es obligatorio, aquí también.
    function syncEmailRequired(form, def) {
        var email = form.elements.correo;
        if (!email) return;
        var required = !!(def.email && def.email.required);
        email.required = required;
        var label = form.querySelector('label[for="f_correo"]');
        if (!label) return;
        var optional = label.querySelector('[data-optional-mark]');
        var mark = label.querySelector('[data-required-mark]');
        if (optional) optional.hidden = required;
        if (mark) mark.hidden = !required;
    }

    function prefillFromQuote(form, quote, focus) {
        if (!quote) return;
        if (quote.paginas && form.elements.paginas) form.elements.paginas.value = quote.paginas;
        if (quote.tipo && form.elements.tipo) {
            var select = form.elements.tipo;
            for (var i = 0; i < select.options.length; i++) {
                if (select.options[i].value === quote.tipo) {
                    select.value = quote.tipo;
                    break;
                }
            }
        }
        if (focus && form.elements.nombre) {
            // Después del scroll suave hasta #contacto
            window.setTimeout(function () {
                try { form.elements.nombre.focus({ preventScroll: true }); } catch (e) { form.elements.nombre.focus(); }
            }, 700);
        }
    }

    function fillHiddenAttribution(form) {
        var attribution = getAttribution();
        ATTRIBUTION_PARAMS.forEach(function (p) {
            if (form.elements[p]) form.elements[p].value = attribution[p] || '';
        });
        if (form.elements.pagina_origen) form.elements.pagina_origen.value = attribution.landing_page || '';
    }

    function initQuoteForm() {
        var target = document.getElementById('hsQuoteForm');
        if (!target) return;
        var form = target.querySelector('#hsCustomQuoteForm');
        if (!form) return;

        var portalId = (target.dataset.portalId || '').trim();
        var formId = (target.dataset.formId || '').trim();
        var region = (target.dataset.region || 'na1').trim();
        var typeMap = parseJSONAttr(target, 'data-type-map', {});
        var messages = parseJSONAttr(target, 'data-messages', {});
        var submitLabel = messages.submit || 'Solicitar cotización';
        var feedback = form.querySelector('.quote-form__feedback');
        var button = form.querySelector('#hsCustomSubmitBtn');
        var definition = FALLBACK_DEFINITION;

        if (!portalId || !formId) {
            console.warn('HubSpot form: missing portalId or formId in #hsQuoteForm');
            return;
        }

        syncEmailRequired(form, definition);
        fillHiddenAttribution(form);
        prefillFromQuote(form, storageGet(QUOTE_KEY), false);
        document.addEventListener('traduc:cotizacion', function (e) {
            prefillFromQuote(form, e.detail, true);
        });

        // Definición real del formulario en HubSpot (embed oculto)
        var hiddenMount = document.createElement('div');
        hiddenMount.id = 'hsQuoteFormSource';
        hiddenMount.style.display = 'none';
        document.body.appendChild(hiddenMount);

        loadHubSpotScript()
            .then(function () {
                if (!window.hbspt || !window.hbspt.forms) return;
                window.hbspt.forms.create({
                    region: region,
                    portalId: portalId,
                    formId: formId,
                    target: '#hsQuoteFormSource',
                    onFormReady: function ($form) {
                        var sourceForm = $form && $form.get ? $form.get(0) : ($form && $form.querySelector ? $form : hiddenMount.querySelector('form'));
                        if (!sourceForm || !sourceForm.querySelectorAll) sourceForm = hiddenMount.querySelector('form');
                        if (!sourceForm) return;
                        var def = readHubSpotDefinition(sourceForm);
                        if (def) {
                            definition = def;
                            syncEmailRequired(form, definition);
                        }
                    }
                });
            })
            .catch(function () {
                console.warn('HubSpot form script could not be loaded; using the known field definition.');
            });

        function showError(message) {
            if (!feedback) return;
            feedback.textContent = message;
            feedback.hidden = false;
        }

        form.addEventListener('submit', function (evt) {
            evt.preventDefault();
            if (feedback) feedback.hidden = true;

            if (!form.reportValidity()) {
                return;
            }

            if (button) {
                button.disabled = true;
                button.textContent = messages.sending || 'Enviando...';
            }

            fillHiddenAttribution(form);
            var built = buildPayload(form, definition, typeMap);

            fetch('https://api.hsforms.com/submissions/v3/integration/submit/' + portalId + '/' + formId, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(built.payload)
            })
                .then(function (res) {
                    if (!res.ok) {
                        return res.json().then(function (data) { throw data; }, function () { throw null; });
                    }
                    return res.json();
                })
                .then(function () {
                    // tracking.js empuja form_submit al cargar /gracias/
                    storageSet(SUBMIT_KEY, { tipo: built.data.tipo });
                    window.location.href = '/gracias';
                })
                .catch(function (error) {
                    if (button) {
                        button.disabled = false;
                        button.textContent = submitLabel;
                    }
                    showError(getHubSpotErrorMessage(error, messages.error || 'No se pudo enviar el formulario. Intenta de nuevo.'));
                    console.error('HubSpot submit error:', error);
                });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initQuoteForm);
    } else {
        initQuoteForm();
    }
})();
