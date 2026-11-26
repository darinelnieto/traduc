<?php
/**
 * Plantilla antigua de la home (ya no aparece en el selector de plantillas).
 *
 * La home ahora usa la plantilla flexible (flexible-page-template.php) y sus secciones se
 * ordenan desde el campo "flexible_content". La migración de functions.php
 * (traduc_migrate_home_to_flexible) cambia la plantilla de la página automáticamente; este
 * archivo solo existe por si alguna página aún apunta a él, y pinta lo mismo que la flexible.
 */
if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}
require get_template_directory() . '/templates/flexible-page-template.php';
