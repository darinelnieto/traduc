<?php
// $script_handle = 'section-services-js';
// wp_enqueue_script(
//     $script_handle,
//     get_template_directory_uri() . '/js/partials-min/section-services.min.js',
//     array('jquery'),
//     null,
//     true
// );
/**
 *
 * Partial Name: section-services
 *
 * Tres bloques: Traducción Certificada (ancho completo) y debajo Médica y Legal en dos columnas.
 * Las tarjetas anteriores (services_group → services) se conservan en ACF pero ya no se pintan.
 *
 */
if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}
$services = get_sub_field('services_group');
$top = $services['top_content'] ?? array();
$blocks_acf = get_sub_field('services_blocks') ?: array();

// Valores por defecto (los del pedido del cliente) mientras los campos estén vacíos.
$defaults = array(
    'certificada' => array(
        'title'           => 'Traducción Certificada',
        'subtitle'        => 'Realizada por traductores oficiales certificados',
        'items'           => "Pasaportes, licencias y documentos de identidad\nDiplomas, actas y certificados académicos\nCartas y declaraciones de apoyo para asilo\nCertificados laborales, de ingresos y antecedentes\nHistorias clínicas y registros médicos\nRegistros civiles: nacimiento, matrimonio y defunción",
        'other_doc_label' => '¿Otro documento?',
        'more_label'      => 'Saber más',
        'more_url'        => '/traduccion-oficial-certificada/',
    ),
    'medica' => array(
        'title'      => 'Traducción Médica',
        'subtitle'   => 'Realizada por médicos traductores oficiales certificados',
        'items'      => "Historias clínicas e informes\nProtocolos de investigación clínica\nFDA · INVIMA · Registros sanitarios\nConsentimientos informados",
        'more_label' => 'Saber más',
        'more_url'   => '/traduccion-medica-especializada/',
    ),
    'legal' => array(
        'title'      => 'Traducción Legal',
        'subtitle'   => 'Realizada por traductores oficiales certificados',
        'items'      => "Contratos internacionales y poderes\nUSCIS · Escrituras · Sentencias\nDue diligence y acuerdos M&A\nCompliance y documentos regulatorios",
        'more_label' => 'Saber más',
        'more_url'   => '/traduccion-legal-y-juridica/',
    ),
);
$modifiers = array('certificada' => 'cert', 'medica' => 'med', 'legal' => 'leg');

$blocks = array();
foreach ($defaults as $slug => $default) {
    $acf_block = isset($blocks_acf[$slug]) && is_array($blocks_acf[$slug]) ? $blocks_acf[$slug] : array();
    $block = array();
    foreach ($default as $field => $value) {
        // other_doc_label puede dejarse vacío a propósito para ocultar el enlace
        if ($field === 'other_doc_label' && array_key_exists($field, $acf_block) && $acf_block[$field] !== null) {
            $block[$field] = $acf_block[$field];
            continue;
        }
        $block[$field] = !empty($acf_block[$field]) ? $acf_block[$field] : $value;
    }
    $block['list'] = array_values(array_filter(array_map('trim', preg_split('/\r\n|\r|\n/', (string) $block['items']))));
    $block['more_href'] = preg_match('#^https?://#i', $block['more_url']) ? $block['more_url'] : home_url( '/' . ltrim($block['more_url'], '/') );
    $block['slug'] = $slug;
    $block['modifier'] = $modifiers[$slug];
    $blocks[] = $block;
}
$other_doc_message = traduc_option('wa_other_doc_message', 'Hola, quiero cotizar la traducción de otro tipo de documento');
$key = 0;
?>
<section class="section-services-partial-0884b5" id="servicios" style="overflow:hidden;position:relative">
    <div class="section-bignum" style="right:-50px;top:0">02</div>
    <div class="wrap" style="position:relative">
      <div class="rev in">
        <?php if(!empty($top['eyebrow'])): ?>
          <span class="eyebrow" data-aos="fade-right"><span class="eyebrow-rule"></span><?= $top['eyebrow']; ?></span>
        <?php endif; if(!empty($top['title'])): ?>
          <h2 class="section__h2" data-aos="fade-right"><?= $top['title']; ?></h2>
        <?php endif; if(!empty($top['subtitle'])): ?>
          <p class="section__sub" data-aos="fade-up"><?= $top['subtitle']; ?></p>
        <?php endif; ?>
      </div>
      <div class="services-grid services-grid--blocks">
        <?php foreach($blocks as $block): $key++; ?>
            <article class="service-card service-card--<?= esc_attr($block['modifier']); ?> service-card--<?= esc_attr($block['slug']); ?><?php if($key === 1): ?> service-card--wide<?php endif; ?>" data-aos="fade-up">
                <div class="service-card__header">
                    <div class="service-card__num" aria-hidden="true"><?= $key < 10 ? '0' . $key : $key; ?></div>
                </div>
                <div class="service-card__content">
                    <h3 class="service-card__title"><?= esc_html($block['title']); ?></h3>
                    <p class="service-card__subtitle"><?= esc_html($block['subtitle']); ?></p>
                    <?php if(!empty($block['list'])): ?>
                        <ul class="service-card__list">
                            <?php foreach($block['list'] as $li): ?>
                                <li><?= esc_html($li); ?></li>
                            <?php endforeach; ?>
                        </ul>
                    <?php endif; ?>
                    <div class="service-card__cta">
                        <?php if(!empty($block['other_doc_label'])): ?>
                            <a
                                href="<?= esc_url( traduc_whatsapp_url($other_doc_message) ); ?>"
                                class="service-card__other"
                                target="_blank"
                                rel="noopener"
                                data-track="whatsapp"
                                data-origen="servicios"
                            >
                                <svg class="service-card__other-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
                                <?= esc_html($block['other_doc_label']); ?>
                            </a>
                        <?php endif; ?>
                        <a href="<?= esc_url( $block['more_href'] ); ?>" class="btn btn--outline btn-arrow">
                            <?= esc_html($block['more_label']); ?>
                        </a>
                    </div>
                </div>
            </article>
        <?php endforeach; ?>
      </div>
    </div>
</section>
