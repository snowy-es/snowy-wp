<?php

if (!defined('ABSPATH')) {
    exit;
}

const SNOWY_WP_CACHE_PREFIX = 'snowy_wp_';
const SNOWY_WP_API_PRODUCTION = 'https://api.snowy.es';
const SNOWY_WP_TTL_STATIONS = 600;
const SNOWY_WP_TTL_HAZARDS  = 900;
const SNOWY_WP_TTL_LIVE     = 300;

/**
 * La clave sale en una cabecera desde PHP, nunca desde el navegador del
 * visitante. Si algun dia estos datos se pidieran con JavaScript desde el
 * cliente habria que quitarla: seria publica.
 */
function snowy_wp_auth_headers()
{
    $key = snowy_wp_api_key();

    return $key ? ['x-api-key' => $key] : [];
}

function snowy_wp_api_base()
{
    $base = untrailingslashit(trim((string) apply_filters('snowy_wp_api_base', (string) SNOWY_WP_API)));

    return snowy_wp_api_base_is_valid($base) ? $base : SNOWY_WP_API_PRODUCTION;
}

function snowy_wp_api_base_is_valid($base)
{
    $parts = wp_parse_url($base);
    if (!is_array($parts) || empty($parts['host']) || empty($parts['scheme']) || preg_match('/\s/', $base)) {
        return false;
    }

    $scheme = strtolower($parts['scheme']);
    if ($scheme === 'https') {
        return true;
    }
    if ($scheme !== 'http') {
        return false;
    }

    $host = strtolower(trim($parts['host'], '[]'));

    return in_array($host, ['localhost', '127.0.0.1', '::1'], true)
        || (bool) preg_match('/\.(localhost|test)$/', $host);
}

function snowy_wp_data_prefix()
{
    return SNOWY_WP_CACHE_PREFIX . substr(md5(snowy_wp_api_base()), 0, 8) . '_';
}

const SNOWY_WP_TIMEOUT  = 3;
const SNOWY_WP_DOWN_TTL = 300;

/**
 * Devuelve el cuerpo decodificado o null. Un fallo de la API nunca es una
 * excepcion aqui: las plantillas tienen que degradar sin romper la pagina.
 *
 * Un fallo del servidor deja una marca durante cinco minutos y, mientras dure,
 * no se vuelve a llamar: los fallos no se cachean, y sin la marca cada visita
 * esperaria el timeout entero de cada widget. Si no hay red se marca la API
 * entera; si responde con error, solo esa ruta.
 */
function snowy_wp_get($path, $timeout = SNOWY_WP_TIMEOUT)
{
    $all_down  = snowy_wp_data_prefix() . 'down';
    $path_down = snowy_wp_data_prefix() . 'down_' . md5(strtok($path, '?'));

    if (get_transient($all_down) || get_transient($path_down)) {
        return null;
    }

    $response = wp_remote_get(snowy_wp_api_base() . $path, [
        'timeout' => $timeout,
        'headers' => snowy_wp_auth_headers(),
    ]);

    if (is_wp_error($response)) {
        set_transient($all_down, 1, SNOWY_WP_DOWN_TTL);
        return null;
    }

    $code = wp_remote_retrieve_response_code($response);
    if ($code === 429 || $code >= 500) {
        set_transient($path_down, 1, SNOWY_WP_DOWN_TTL);
        return null;
    }
    if ($code !== 200) {
        return null;
    }

    $data = json_decode(wp_remote_retrieve_body($response), true);

    return is_array($data) ? $data : null;
}

const SNOWY_WP_TTL_FALLBACK = DAY_IN_SECONDS;

/**
 * Cache con red de seguridad.
 *
 * Ademas de la copia de trabajo, se guarda la ultima respuesta buena durante un
 * dia. Si la API deja de responder, el widget sigue pintando ese dato con su
 * antiguedad en vez de desaparecer de la pagina: una caida de media hora no
 * deberia dejar un hueco en un articulo publicado.
 *
 * Solo null es un fallo. Una lista vacia es una respuesta valida (un dia sin
 * avisos) y se guarda como tal: tratarla como fallo pintaba los avisos de ayer.
 */
function snowy_wp_cached($key, $ttl, callable $fetch)
{
    $name     = snowy_wp_data_prefix() . $key;
    $fallback = snowy_wp_data_prefix() . 'last_' . $key;

    $cached = get_transient($name);
    if (is_array($cached)) {
        return $cached;
    }

    $fresh = $fetch();

    if ($fresh === null) {
        $last = get_transient($fallback);

        return is_array($last) && isset($last['data']) ? $last['data'] : [];
    }

    set_transient($name, $fresh, $ttl);
    set_transient($fallback, ['data' => $fresh, 'ts' => time()], SNOWY_WP_TTL_FALLBACK);

    return $fresh;
}

/**
 * Momento de la ultima respuesta buena, para no anunciar como "actualizado
 * ahora" un dato que viene de la copia de seguridad.
 */
function snowy_wp_data_time($key)
{
    $last = get_transient(snowy_wp_data_prefix() . 'last_' . $key);

    return is_array($last) && isset($last['ts']) ? (int) $last['ts'] : null;
}

const SNOWY_WP_TTL_REGIONS = WEEK_IN_SECONDS;

/**
 * Código ISO de la región configurada. El ajuste guarda el nombre que dan las
 * estaciones («Navarra», «Cataluña»): el engine lo pasa a código con
 * /regions?name=, que entiende los nombres de cada red.
 */
function snowy_wp_region_code()
{
    $region = trim((string) snowy_wp_option('region'));
    if ($region === '') {
        return '';
    }

    $found = snowy_wp_cached('region_code_' . md5($region), SNOWY_WP_TTL_REGIONS, static function () use ($region) {
        $listing = snowy_wp_get('/regions?' . http_build_query(['level' => 'ccaa', 'name' => $region]));
        if (!isset($listing['regions'])) {
            return null;
        }

        return count($listing['regions']) === 1 ? ['code' => (string) $listing['regions'][0]['code']] : null;
    });

    return (string) ($found['code'] ?? '');
}

/**
 * Ruta de la API con la región configurada. Devuelve null si hay región pero
 * el engine no la reconoce: pedir la red entera pintaría toda España con el
 * título de la región.
 */
function snowy_wp_regional_path($path)
{
    if (trim((string) snowy_wp_option('region')) === '') {
        return $path;
    }

    $code = snowy_wp_region_code();

    return $code === '' ? null : $path . '?' . http_build_query(['region' => $code]);
}

const SNOWY_WP_OUTLINE_OPTION = 'snowy_wp_outline_';

/**
 * Contorno simplificado de una región (MultiPolygon de GeoJSON, en lon/lat).
 * La última copia buena se guarda como opción, sin caducidad: un tema que
 * recorta o dibuja con el contorno no puede quedarse sin él porque la API
 * falle más de un día.
 */
function snowy_wp_region_outline($code)
{
    if (!preg_match(SNOWY_WP_REGION_PATTERN, (string) $code)) {
        return null;
    }

    $stored = SNOWY_WP_OUTLINE_OPTION . $code;
    $geometry = snowy_wp_cached('region_outline_' . $code, SNOWY_WP_TTL_REGIONS, static function () use ($code, $stored) {
        $detail = snowy_wp_get('/regions/' . rawurlencode($code) . '?geometry=simplified');
        $fresh = $detail['region']['geometry'] ?? null;
        if (isset($fresh['coordinates'])) {
            update_option($stored, $fresh, false);
        }

        return $fresh;
    });

    if (isset($geometry['coordinates'])) {
        return $geometry;
    }

    $last = get_option($stored);

    return isset($last['coordinates']) ? $last : null;
}

/**
 * Estaciones con dato actual, filtradas por la region configurada. Sin region
 * se devuelve la red entera.
 */
function snowy_wp_stations_key()
{
    return 'stations_' . md5(trim((string) snowy_wp_option('region')));
}

function snowy_wp_stations()
{
    $stations = snowy_wp_cached(snowy_wp_stations_key(), SNOWY_WP_TTL_STATIONS, static function () {
        $path = snowy_wp_regional_path('/stations/markers');
        $stations = $path === null ? null : snowy_wp_get($path);

        return $stations === null ? null : array_values($stations);
    });

    return is_array($stations) ? array_map('snowy_wp_station_today', $stations) : $stations;
}

/**
 * La lluvia es el acumulado del dia de la ultima lectura: pasada la medianoche,
 * una estacion que aun no ha vuelto a medir trae la de ayer.
 */
function snowy_wp_station_today($station)
{
    static $midnight = null;
    $midnight = $midnight ?? (new DateTimeImmutable('today', wp_timezone()))->getTimestamp();

    if (!empty($station['lastUpdate']) && $station['lastUpdate'] < $midnight * 1000) {
        $station['precipitation'] = null;
    }

    return $station;
}

/**
 * Avisos de AEMET de la region configurada, agrupados por dia. El engine
 * decide a que region pertenece cada zona de aviso.
 */
function snowy_wp_hazards()
{
    $region = trim((string) snowy_wp_option('region'));

    return snowy_wp_cached('hazards_' . md5($region), SNOWY_WP_TTL_HAZARDS, static function () {
        $path = snowy_wp_regional_path('/hazards');
        $all = $path === null ? null : snowy_wp_get($path);
        if ($all === null) {
            return null;
        }

        $days = [
            'today'            => __('Hoy', 'snowy-wp'),
            'tomorrow'         => __('Mañana', 'snowy-wp'),
            'dayAfterTomorrow' => __('Pasado mañana', 'snowy-wp'),
        ];

        $out = [];
        foreach ($days as $key => $label) {
            $items = array_values($all[$key] ?? []);
            if ($items) {
                $out[] = ['label' => $label, 'items' => $items];
            }
        }

        return $out;
    });
}

/**
 * Lectura en vivo de una estacion.
 *
 * /stations/markers es un snapshot por lotes y puede ir con retraso;
 * /stations-metrics/<red>/<id> es la medida real, la misma que usa la ficha de
 * snowy.es.
 */
function snowy_wp_live_station($network, $id)
{
    return snowy_wp_cached('live_' . md5($network . $id), SNOWY_WP_TTL_LIVE, static function () use ($network, $id) {
        return snowy_wp_get(sprintf(
            '/stations-metrics/%s/%s',
            rawurlencode(strtolower($network)),
            rawurlencode($id)
        ));
    });
}

/**
 * Borra los transients del plugin. Los nombres se buscan en la tabla de
 * opciones porque WordPress no ofrece un listado de transients por prefijo.
 */
function snowy_wp_flush_cache()
{
    global $wpdb;

    $like = $wpdb->esc_like('_transient_' . SNOWY_WP_CACHE_PREFIX) . '%';
    $names = $wpdb->get_col($wpdb->prepare(
        "SELECT option_name FROM {$wpdb->options} WHERE option_name LIKE %s",
        $like
    ));

    foreach ($names as $name) {
        delete_transient(substr($name, strlen('_transient_')));
    }
}
