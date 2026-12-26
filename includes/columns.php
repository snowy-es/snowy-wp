<?php

if (!defined('ABSPATH')) {
    exit;
}

const SNOWY_WP_KIND_RAIN_GAUGE = 'RAIN_GAUGE';

function snowy_wp_station_columns($frozen = false)
{
    return [
        'current'  => ['label' => __('Ahora', 'snowy-wp')],
        'tmax'     => ['label' => __('Máx.', 'snowy-wp')],
        'tmin'     => ['label' => __('Mín.', 'snowy-wp')],
        'rain'     => ['label' => $frozen ? __('Lluvia (l/m²)', 'snowy-wp') : __('Lluvia hoy (l/m²)', 'snowy-wp')],
        'gust'     => ['label' => $frozen ? __('Racha (km/h)', 'snowy-wp') : __('Racha hoy (km/h)', 'snowy-wp')],
        'humidity' => ['label' => __('Humedad', 'snowy-wp')],
    ];
}

/**
 * La lluvia y la racha son del día que se enseña: una estación que dejó de
 * medir ayer no puede salir con el acumulado de ayer como si fuera de hoy.
 */
function snowy_wp_station_value($station, $key, $day)
{
    $today = is_array($station['today'] ?? null) ? $station['today'] : [];
    $read_on = !empty($station['lastUpdate']) ? wp_date('Y-m-d', intdiv((int) $station['lastUpdate'], 1000)) : null;

    switch ($key) {
        case 'rain':
            $value = $read_on === $day ? ($station['precipitation'] ?? null) : null;
            break;
        case 'gust':
            $value = ($today['date'] ?? $day) === $day ? ($today['gustMax'] ?? null) : null;
            break;
        case 'tmax':
        case 'tmin':
            $value = $today[$key] ?? null;
            break;
        default:
            $value = $station[$key] ?? null;
    }

    return is_numeric($value) ? (float) $value : null;
}

/**
 * «Sin sensor» solo cuando lo dice el catálogo: un pluviómetro no mide otra
 * cosa. En el resto, que falte el dato no significa que falte el sensor.
 */
function snowy_wp_station_cell($station, $key, $value)
{
    if ($value === null) {
        return $key !== 'rain' && ($station['kind'] ?? '') === SNOWY_WP_KIND_RAIN_GAUGE
            ? '<span class="snowy-wp-none">' . esc_html__('Sin sensor', 'snowy-wp') . '</span>'
            : '—';
    }
    if ($key === 'humidity') {
        return esc_html(number_format($value, 0, ',', '.') . ' %');
    }

    return esc_html(in_array($key, ['rain', 'gust'], true) ? number_format($value, 1, ',', '.') : snowy_wp_temp($value));
}

add_action('init', 'snowy_wp_register_table_sort');
function snowy_wp_register_table_sort()
{
    wp_register_script(
        'snowy-wp-table-sort',
        plugins_url('assets/table-sort.js', dirname(__DIR__) . '/snowy-wp.php'),
        [],
        SNOWY_WP_VERSION,
        true
    );
}
