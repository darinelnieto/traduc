<?php
$script_handle = 'cotizador-js';
$script_file = get_template_directory() . '/js/partials-min/cotizador.min.js';
wp_enqueue_script(
    $script_handle,
    get_template_directory_uri() . '/js/partials-min/cotizador.min.js',
    array(),
    file_exists($script_file) ? filemtime($script_file) : null,
    true
);
/**
 *
 * Partial Name: cotizador
 *
 * Cotizador automático: tarifa por página con descuentos por volumen.
 * Tarifa, umbrales, porcentajes y textos en Theme Settings → Conversión → Cotizador.
 *
 */
if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}
$t = array(
    'eyebrow'        => traduc_option('quote_eyebrow', 'Cotizador'),
    'title'          => traduc_option('quote_title', 'Calcula el valor de tu traducción'),
    'subtitle'       => traduc_option('quote_subtitle', 'Escribe el número de páginas y el tipo de documento para ver un valor de referencia al instante.'),
    'pages_label'    => traduc_option('quote_pages_label', 'Número de páginas'),
    'type_label'     => traduc_option('quote_type_label', 'Tipo de documento'),
    'subtotal_label' => traduc_option('quote_subtotal_label', 'Subtotal'),
    'discount_label' => traduc_option('quote_discount_label', 'Descuento'),
    'total_label'    => traduc_option('quote_total_label', 'Total'),
    'note'           => traduc_option('quote_note', 'Valor de referencia. El precio final se confirma al revisar el documento.'),
    'btn_wa'         => traduc_option('quote_btn_wa', 'Enviar mi cotización por WhatsApp'),
    'btn_form'       => traduc_option('quote_btn_form', 'Prefiero que me contacten'),
);
$config = array(
    'rate'       => (float) traduc_option('quote_rate', 45000),
    't1'         => (int) traduc_option('quote_tier1_over', 50),
    'p1'         => (float) traduc_option('quote_tier1_pct', 5),
    't2'         => (int) traduc_option('quote_tier2_over', 100),
    'p2'         => (float) traduc_option('quote_tier2_pct', 10),
    'waNumber'   => traduc_whatsapp_number(),
    'waTemplate' => (string) traduc_option('quote_wa_message', 'Hola, coticé en la web: {N} páginas, {tipo}, total aprox. {total}. Quiero confirmar.'),
);
$types = traduc_doc_types();
$initial_pages = 1;
// Valores iniciales calculados en PHP para que no haya saltos antes de que cargue el JS.
$initial_total = $initial_pages * $config['rate'];
$format = function($n) { return '$ ' . number_format((float) $n, 0, ',', '.'); };
// Mensaje inicial (1 página, primer tipo): el JS lo actualiza en vivo.
$initial_message = strtr(
    str_replace('{N} páginas', '{N} página', $config['waTemplate']),
    array('{N}' => $initial_pages, '{tipo}' => $types[0], '{total}' => $format($initial_total))
);
?>
<section class="cotizador-partial-5c1e7a" id="cotizador" data-config="<?= esc_attr( wp_json_encode($config) ); ?>">
    <div class="wrap">
        <div class="cotizador__intro">
            <?php if(!empty($t['eyebrow'])): ?>
                <span class="eyebrow"><span class="eyebrow-rule"></span><?= esc_html($t['eyebrow']); ?></span>
            <?php endif; ?>
            <h2 class="section__h2"><?= wp_kses_post($t['title']); ?></h2>
            <?php if(!empty($t['subtitle'])): ?>
                <p class="section__sub"><?= esc_html($t['subtitle']); ?></p>
            <?php endif; ?>
        </div>
        <div class="cotizador__card">
            <form class="cotizador__form" novalidate onsubmit="return false;">
                <div class="cotizador__field">
                    <label class="cotizador__label" for="cotizador-paginas"><?= esc_html($t['pages_label']); ?></label>
                    <input
                        class="cotizador__input"
                        id="cotizador-paginas"
                        name="paginas"
                        type="number"
                        inputmode="numeric"
                        min="1"
                        step="1"
                        value="<?= (int) $initial_pages; ?>"
                        required
                    >
                </div>
                <div class="cotizador__field">
                    <label class="cotizador__label" for="cotizador-tipo"><?= esc_html($t['type_label']); ?></label>
                    <select class="cotizador__select" id="cotizador-tipo" name="tipo">
                        <?php foreach($types as $type): ?>
                            <option value="<?= esc_attr($type); ?>"><?= esc_html($type); ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
            </form>
            <div class="cotizador__result">
                <dl class="cotizador__summary">
                    <div class="cotizador__row">
                        <dt><?= esc_html($t['subtotal_label']); ?></dt>
                        <dd data-out="subtotal"><?= esc_html($format($initial_total)); ?></dd>
                    </div>
                    <div class="cotizador__row cotizador__row--discount">
                        <dt><?= esc_html($t['discount_label']); ?> <span class="cotizador__pct" data-out="pct">(0 %)</span></dt>
                        <dd data-out="discount"><?= esc_html($format(0)); ?></dd>
                    </div>
                    <div class="cotizador__row cotizador__row--total">
                        <dt><?= esc_html($t['total_label']); ?></dt>
                        <dd data-out="total" aria-live="polite"><?= esc_html($format($initial_total)); ?></dd>
                    </div>
                </dl>
                <p class="cotizador__note"><?= esc_html($t['note']); ?></p>
                <div class="cotizador__actions">
                    <a
                        class="cotizador__btn cotizador__btn--wa"
                        href="<?= esc_url( traduc_whatsapp_url($initial_message) ); ?>"
                        target="_blank"
                        rel="noopener"
                        data-track="whatsapp"
                        data-origen="cotizador"
                    ><?= esc_html($t['btn_wa']); ?></a>
                    <a class="cotizador__btn cotizador__btn--form" href="#contacto"><?= esc_html($t['btn_form']); ?></a>
                </div>
            </div>
        </div>
    </div>
</section>
