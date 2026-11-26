<?php
/**
 *
 * Partial Name: quote-form
 *
 * Formulario corto de cotización (home → contact y páginas flexibles → flexible_contact).
 * Se envía con js/partials/contact.js a la API de formularios de HubSpot (v3), igual que antes:
 * el JS lee la definición del formulario de HubSpot para saber qué campos existen y cuáles
 * son obligatorios, y arma el envío con las equivalencias de Theme Settings → HubSpot form.
 *
 */
if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}
$hubspot_portal_id = get_field( 'hubspot_portal_id', 'option' );
$hubspot_form_id = get_field( 'hubspot_form_id', 'option' );
$hubspot_region = get_field( 'hubspot_region', 'option' );

// Fallbacks avoid empty embed attributes when ACF options are not yet configured.
$hubspot_portal_id = $hubspot_portal_id ? $hubspot_portal_id : '51136954';
$hubspot_form_id = $hubspot_form_id ? $hubspot_form_id : '8cb046c1-a274-4e58-a4a9-8524d01c2ade';
$hubspot_region = $hubspot_region ? $hubspot_region : 'na1';

// Tipo del formulario corto → valores de tipo_de_documento y sector en HubSpot
$map_raw = (string) traduc_option('hubspot_type_map', "Certificada = Certificada / Apostilla | Personal / Migratorio\nMédica = Médico / Clínico | Salud / Life Sciences\nLegal = Legal / Contractual | Legal / Regulatorio\nOtro = Otro | Personal / Migratorio");
$type_map = array();
foreach (preg_split('/\r\n|\r|\n/', $map_raw) as $line) {
    if (strpos($line, '=') === false) continue;
    list($label, $values) = array_map('trim', explode('=', $line, 2));
    $parts = array_map('trim', explode('|', $values));
    if ($label === '') continue;
    $type_map[$label] = array('tipo' => $parts[0] ?? '', 'sector' => $parts[1] ?? '');
}

$f = array(
    'name_label'        => traduc_option('form_name_label', 'Nombre'),
    'name_placeholder'  => traduc_option('form_name_placeholder', 'Tu nombre'),
    'wa_label'          => traduc_option('form_whatsapp_label', 'WhatsApp'),
    'wa_placeholder'    => traduc_option('form_whatsapp_placeholder', '+57 300 000 0000'),
    'email_label'       => traduc_option('form_email_label', 'Correo'),
    'email_placeholder' => traduc_option('form_email_placeholder', 'tu@correo.com'),
    'type_label'        => traduc_option('form_type_label', 'Tipo de documento'),
    'type_placeholder'  => traduc_option('form_type_placeholder', 'Selecciona'),
    'pages_label'       => traduc_option('form_pages_label', 'Número de páginas'),
    'pages_placeholder' => traduc_option('form_pages_placeholder', 'Se llena solo si usaste el cotizador'),
    'optional'          => traduc_option('form_optional_label', '(opcional)'),
    'submit'            => traduc_option('form_submit_label', 'Solicitar cotización'),
    'sending'           => traduc_option('form_sending_label', 'Enviando...'),
    'error'             => traduc_option('form_error_message', 'No se pudo enviar el formulario. Intenta de nuevo o escríbenos por WhatsApp.'),
);
$types = traduc_doc_types();
$messages = array('submit' => $f['submit'], 'sending' => $f['sending'], 'error' => $f['error']);
?>
<div
    id="hsQuoteForm"
    class="quote-form"
    data-portal-id="<?php echo esc_attr( $hubspot_portal_id ); ?>"
    data-form-id="<?php echo esc_attr( $hubspot_form_id ); ?>"
    data-region="<?php echo esc_attr( $hubspot_region ); ?>"
    data-type-map="<?php echo esc_attr( wp_json_encode( $type_map ) ); ?>"
    data-messages="<?php echo esc_attr( wp_json_encode( $messages ) ); ?>"
    data-aos="fade-up"
>
    <form class="form-grid" id="hsCustomQuoteForm" action="#" method="post">
        <div class="fg">
            <label class="fl" for="f_nombre"><?= esc_html($f['name_label']); ?> *</label>
            <input class="fi" type="text" id="f_nombre" name="nombre" autocomplete="name" placeholder="<?= esc_attr($f['name_placeholder']); ?>" required>
        </div>
        <div class="fg">
            <label class="fl" for="f_whatsapp"><?= esc_html($f['wa_label']); ?> *</label>
            <input class="fi" type="tel" id="f_whatsapp" name="whatsapp" autocomplete="tel" inputmode="tel" minlength="7" placeholder="<?= esc_attr($f['wa_placeholder']); ?>" required>
        </div>
        <div class="fg">
            <label class="fl" for="f_correo">
                <?= esc_html($f['email_label']); ?>
                <span class="fl__optional" data-optional-mark><?= esc_html($f['optional']); ?></span>
                <span class="fl__required" data-required-mark hidden>*</span>
            </label>
            <input class="fi" type="email" id="f_correo" name="correo" autocomplete="email" placeholder="<?= esc_attr($f['email_placeholder']); ?>">
        </div>
        <div class="fg">
            <label class="fl" for="f_tipo"><?= esc_html($f['type_label']); ?> *</label>
            <select class="fs" id="f_tipo" name="tipo" required>
                <option value=""><?= esc_html($f['type_placeholder']); ?></option>
                <?php foreach($types as $type): ?>
                    <option value="<?= esc_attr($type); ?>"><?= esc_html($type); ?></option>
                <?php endforeach; ?>
            </select>
        </div>
        <div class="fg">
            <label class="fl" for="f_paginas"><?= esc_html($f['pages_label']); ?> <span class="fl__optional"><?= esc_html($f['optional']); ?></span></label>
            <input class="fi" type="number" id="f_paginas" name="paginas" min="1" step="1" inputmode="numeric" placeholder="<?= esc_attr($f['pages_placeholder']); ?>">
        </div>
        <?php // Origen de la visita (pauta): se llenan desde sessionStorage al cargar y al enviar ?>
        <input type="hidden" name="utm_source" value="">
        <input type="hidden" name="utm_medium" value="">
        <input type="hidden" name="utm_campaign" value="">
        <input type="hidden" name="gclid" value="">
        <input type="hidden" name="fbclid" value="">
        <input type="hidden" name="pagina_origen" value="">
        <div class="fg fg--full">
            <button type="submit" class="btn btn--terra btn--lg btn-arrow" id="hsCustomSubmitBtn"><?= esc_html($f['submit']); ?></button>
        </div>
        <div class="fg fg--full quote-form__feedback" role="alert" aria-live="assertive" hidden></div>
    </form>
</div>
