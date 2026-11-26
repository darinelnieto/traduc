<?php
// La cabecera limpia no necesita JS (el parallax de hero.js era para el mockup del documento).
// $script_handle = 'hero-js';
// wp_enqueue_script(
//     $script_handle,
//     get_template_directory_uri() . '/js/partials-min/hero.min.js',
//     array('jquery'),
//     null,
//     true
// );
/**
 *
 * Partial Name: hero
 *
 * Cabecera limpia: H1, subtítulo, un botón al cotizador y fila de logos de clientes.
 * Los campos anteriores (hero_content: video, mockup del documento, tags) se conservan en ACF
 * pero ya no se pintan.
 *
 */
if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}
$hero = get_field('hero_clean') ?: array();

$title       = !empty($hero['title']) ? $hero['title'] : 'Expertos en Traducciones Oficiales Certificadas';
$subtitle    = !empty($hero['subtitle']) ? $hero['subtitle'] : 'Traductores oficiales con más de 20 años de experiencia. Documentos aceptados por embajadas, universidades y entidades migratorias.';
$cta_label   = !empty($hero['cta_label']) ? $hero['cta_label'] : 'Cotiza gratis';
$logos_label = !empty($hero['logos_label']) ? $hero['logos_label'] : 'Algunos de nuestros clientes';
$show_logos  = !isset($hero['show_logos']) || $hero['show_logos'] === null || (bool) $hero['show_logos'];

// Logos: se reutilizan los de la sección de clientes.
$customers = get_field('customers_group');
$logos = ($show_logos && !empty($customers['customer_list'])) ? $customers['customer_list'] : array();
?>
<section class="hero-partial-b94fa3" id="inicio">
    <div class="wrap hero__inner">
        <h1 class="hero__title"><?= wp_kses_post( nl2br( $title ) ); ?></h1>
        <p class="hero__subtitle"><?= wp_kses_post( $subtitle ); ?></p>
        <a href="#cotizador" class="call-to-action primary hero__cta"><?= esc_html( $cta_label ); ?></a>
        <?php if(!empty($logos)): ?>
            <ul class="hero__logos" aria-label="<?= esc_attr( $logos_label ); ?>">
                <?php foreach($logos as $item): if(empty($item['image'])) continue; ?>
                    <li class="hero__logo">
                        <?= wp_get_attachment_image($item['image'], 'medium', false, array(
                            'class'    => 'hero__logo-img',
                            'decoding' => 'async',
                            'loading'  => 'eager',
                        )); ?>
                    </li>
                <?php endforeach; ?>
            </ul>
        <?php endif; ?>
    </div>
</section>
