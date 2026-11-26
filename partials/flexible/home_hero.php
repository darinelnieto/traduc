<?php
/**
 *
 * Partial Name: home_hero (layout flexible "Hero limpio")
 *
 * Cabecera limpia: H1, subtítulo, un botón al cotizador y fila de logos de clientes.
 * No necesita JS.
 *
 */
if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}
$hero = get_sub_field('hero_clean') ?: array();

$title       = !empty($hero['title']) ? $hero['title'] : 'Expertos en Traducciones Oficiales Certificadas';
$subtitle    = !empty($hero['subtitle']) ? $hero['subtitle'] : 'Traductores oficiales con más de 20 años de experiencia. Documentos aceptados por embajadas, universidades y entidades migratorias.';
$cta_label   = !empty($hero['cta_label']) ? $hero['cta_label'] : 'Cotiza gratis';
$logos_label = !empty($hero['logos_label']) ? $hero['logos_label'] : 'Algunos de nuestros clientes';
$show_logos  = !isset($hero['show_logos']) || $hero['show_logos'] === null || (bool) $hero['show_logos'];

$logos = $show_logos ? (get_sub_field('logos') ?: array()) : array();
?>
<section class="hero-partial-b94fa3" id="inicio">
    <div class="wrap hero__inner">
        <h1 class="hero__title"><?= wp_kses_post( nl2br( $title ) ); ?></h1>
        <p class="hero__subtitle"><?= wp_kses_post( $subtitle ); ?></p>
        <a href="#cotizador" class="call-to-action primary hero__cta"><?= esc_html( $cta_label ); ?></a>
        <?php if(!empty($logos)): ?>
            <ul class="hero__logos" aria-label="<?= esc_attr( $logos_label ); ?>">
                <?php foreach($logos as $image_id): ?>
                    <li class="hero__logo">
                        <?= wp_get_attachment_image($image_id, 'medium', false, array(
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
