<?php
/**
 * 
 * Header.
 *
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}
?>
<!DOCTYPE html>
<html class="no-js" <?php language_attributes(); ?>>

<head>
  <meta charset="utf-8">
  <?php if ( $traduc_gtm_id = traduc_gtm_id() ) : ?>
  <!-- Google Tag Manager -->
  <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
  new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
  j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
  'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
  })(window,document,'script','dataLayer','<?= esc_js( $traduc_gtm_id ); ?>');</script>
  <!-- End Google Tag Manager -->
  <?php endif; ?>
  <meta http-equiv="X-UA-Compatible" content="IE=edge,chrome=1">
  <title><?php wp_title('|', true, 'right'); ?> <?php bloginfo('name'); ?></title>
  <meta name="description" content="">
  <?php 
    $custom_metadatos = get_field('metadatos', 'option');
    if(!empty($custom_metadatos)): foreach($custom_metadatos as $metadato):
  ?>
    <?= $metadato['item']; ?>
  <?php endforeach; endif; ?>
  <meta name="author" content="TraduC">
  <link rel="pingback" href="<?php bloginfo('pingback_url'); ?>" />
  <?php wp_head(); ?>
  <?php if ( have_rows('json_ld_scripts', 'option') ) : ?>
    <?php while ( have_rows('json_ld_scripts', 'option') ) : the_row(); ?>
      <?php
        $json_ld_item = get_sub_field('item', false);
        if ( empty($json_ld_item) ) {
          continue;
        }
        $json_ld_item = preg_replace('/^\s*<p>\s*(<script\b[\s\S]*?<\/script>)\s*<\/p>\s*$/i', '$1', $json_ld_item);
      ?>
      <?= $json_ld_item; ?>
    <?php endwhile; ?>
  <?php endif; ?>
  <?php if ( have_rows('json_ld_scripts_individual') ) : ?>
    <?php while ( have_rows('json_ld_scripts_individual') ) : the_row(); ?>
      <?php
        $json_ld_item = get_sub_field('item', false);
        if ( empty($json_ld_item) ) {
          continue;
        }
        $json_ld_item = preg_replace('/^\s*<p>\s*(<script\b[\s\S]*?<\/script>)\s*<\/p>\s*$/i', '$1', $json_ld_item);
      ?>
      <?= $json_ld_item; ?>
    <?php endwhile; ?>
  <?php endif; ?>
</head>

<body <?php body_class(); ?>>
<?php if ( $traduc_gtm_id = traduc_gtm_id() ) : ?>
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=<?= esc_attr( $traduc_gtm_id ); ?>" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->
<?php endif; ?>
<?php $analityc ?>
<div id="page"> <!-- +Page container -->

  <header id="header-wrapper" class="<?php if(is_front_page() === true): ?>home<?php endif; ?>">
    <?php get_template_part('/partials/globals/header'); ?>
  </header>