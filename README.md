# Snowy para WordPress

Plugin de WordPress que publica en cualquier web datos de la red de estaciones de [Snowy](https://snowy.es): extremos del día, rachas, lluvia, avisos de AEMET, fichas de estación, calidad del aire, polen, embalses y el clima de un punto o una región desde 1950. Casi todo es dato medido; la única predicción es `[snowy_prevision]`, y lo dice en su pie. Cada pieza existe como shortcode y como bloque de Gutenberg.

El plugin pide los datos a la API de Snowy (`api.snowy.es`, el repo `snowy-engine`) desde el servidor de WordPress. La Rioja Meteo lo usa en [lariojameteo.es](https://lariojameteo.es).

## Requisitos

- WordPress 6.0 o posterior.
- PHP 7.4 o posterior.
- Una clave de la API de Snowy. El plugin es libre, pero los datos no son públicos: pide la clave en [hola@snowy.es](mailto:hola@snowy.es) contando qué vas a publicar y qué datos necesitas.

## Instalación

1. Descarga `snowy-wp.zip` de la [última release](https://github.com/snowy-es/snowy-wp/releases/latest).
2. En el admin de WordPress, Plugins > Añadir nuevo > Subir plugin, y elige el zip.
3. Activa el plugin.
4. En Ajustes > Snowy, introduce la clave de API.
5. Si solo quieres una parte de la red, elige la región en el mismo sitio. Vacío es la red completa.

La clave también se puede definir en `wp-config.php`, y entonces tiene prioridad sobre la de los ajustes. Así no queda guardada en la base de datos:

```php
define( 'SNOWY_API_KEY', 'sk_live_...' );
```

Una vez instalado, el plugin avisa en Plugins cuando hay una versión nueva publicada en las releases de este repo.

## Uso

En el editor de bloques, escribe `/snowy` y aparecen todos los bloques, que se previsualizan dentro del propio editor. En el editor clásico o en una plantilla del tema, usa el shortcode. El menú Widgets Snowy del admin lista los shortcodes con sus atributos y los identificadores de las estaciones de tu región.

| Shortcode | Qué muestra |
|---|---|
| `[snowy_avisos]` | Avisos de AEMET vigentes para hoy, mañana y pasado |
| `[snowy_extremos limite="8"]` | Las estaciones más cálidas y más frías del día |
| `[snowy_estaciones]` | Tabla con temperatura, máxima, mínima y humedad de cada estación |
| `[snowy_viento limite="8"]` | Ranking de rachas máximas |
| `[snowy_lluvia]` | Lluvia acumulada del día, solo de las estaciones que han recogido algo |
| `[snowy_ranking variable="racha"]` | Ranking por `temperatura`, `maxima`, `minima`, `lluvia`, `racha`, `humedad` o `presion` |
| `[snowy_estacion id="9115X"]` | Ficha de una estación, con las últimas 24 horas, para incrustar en un artículo |
| `[snowy_comparador ids="A,B"]` | Varias estaciones enfrentadas en columnas |
| `[snowy_aire]` | Calidad del aire: índice europeo, PM2,5, PM10, ozono y NO₂ |
| `[snowy_polen]` | Polen de gramíneas, olivo, abedul, aliso, artemisa y ambrosía |
| `[snowy_calima]` | Previsión de polvo sahariano por días |
| `[snowy_embalses]` | Agua embalsada de la región, con el desglose por embalse |
| `[snowy_prevision loc="…"]` | Previsión por días con el consenso de ECMWF, GFS e ICON |
| `[snowy_clima]` | Cuánto ha cambiado el clima del lugar desde 1950 |
| `[snowy_clima_calendario]` | Cada día del año frente a lo normal de su fecha |
| `[snowy_clima_meses]` | Anomalía de cada mes frente a 1991-2020 |
| `[snowy_clima_extremo]` | Si el último año completo fue extremo |
| `[snowy_clima_serie]` | Media de cada año desde 1950 y su tendencia |
| `[snowy_clima_franjas]` | Franjas climáticas del lugar |
| `[snowy_clima_veranos]` | Veranos por décadas |
| `[snowy_clima_cambios]` | Temperatura, días de calor, noches tropicales y heladas, antes y ahora |
| `[snowy_clima_lluvia]` | Lluvia del año frente a la normal (solo para una región) |

Aire, polen, calima, previsión y clima se sitúan solos en el centro de las estaciones de tu región. Para otro punto, `lat` y `lon`. La previsión y el clima aceptan también `loc` con el identificador de la localidad en snowy.es, el de su dirección (`logrono-espana` en `snowy.es/tiempo/logrono-espana`). Los widgets de clima aceptan además `region` con un código ISO 3166-2 (por ejemplo `ES-RI` para La Rioja) y entonces pintan la media de toda la región.

Todos los shortcodes admiten `nivel="h2|h3|h4"` para el título, `cabecera="no"`, `variante="compacta"`, `esquema="claro|oscuro|auto"` y `clase="..."`. En los bloques, esas opciones están en el panel Apariencia.

Con `modo="snapshot"`, `[snowy_avisos]` y `[snowy_estaciones]` guardan los datos la primera vez que se pinta la entrada y desde entonces muestran esos, con la fecha. Sirve para que un artículo antiguo no enseñe los datos de hoy.

## Aspecto

El aspecto por defecto es el de snowy.es. Se puede cambiar sin tocar el plugin:

- En Ajustes > Snowy: color de acento, redondeo de las esquinas, tipografía (la de Snowy, la del tema o la del sistema), esquema claro, oscuro o automático, y una casilla para no cargar los estilos del plugin.
- Con variables CSS de prefijo `--snowy-` definidas en el tema, sobre `:root` o sobre cualquier contenedor.
- Con plantillas: copia `templates/<widget>.php` del plugin a `<tu-tema>/snowy-wp/<widget>.php` y edítala. Se busca primero en el tema hijo.

Para desarrolladores hay filtros sobre los datos (`snowy_wp_widget_data`), el HTML (`snowy_wp_widget_html`), las clases (`snowy_wp_widget_classes`), la plantilla (`snowy_wp_locate_template`), la hoja de estilos (`snowy_wp_css`, `snowy_wp_css_tokens`, `snowy_wp_load_css`) y la URL de la API (`snowy_wp_api_base`). La lista completa está en Widgets Snowy > Personalizar el aspecto.

Cada widget lleva la atribución de los datos. Es una condición de la clave: quitarla con una plantilla o un filtro la incumple.

## Cómo se comporta

- La clave no llega al navegador. Las llamadas salen de PHP con `wp_remote_get`.
- Los datos se guardan en caché con transients, según cada cuánto cambian: diez minutos las estaciones, quince los avisos y hasta una semana la serie climática. Guardar los ajustes vacía la caché.
- Si la API no responde, cada widget muestra su última respuesta buena o no se pinta, y la página se sirve igual. El fallo se recuerda cinco minutos para no esperar a la API en cada visita.
- Los estilos solo se cargan en las páginas que llevan un widget. Si el tema llama a los shortcodes desde una plantilla, actívalos para todo el sitio en los ajustes.
- Al desinstalar, `uninstall.php` borra los ajustes y la caché. Los datos congelados con `modo="snapshot"` se quedan en las entradas.

## Desarrollo

No hay paso de compilación ni dependencias: es PHP y un `assets/blocks.js` que usa los paquetes globales de WordPress. Para probarlo, enlaza o copia la carpeta en `wp-content/plugins/snowy-wp` de un WordPress local.

```
snowy-wp.php          arranque, constantes y carga
includes/api.php      cliente HTTP, caché y tolerancia a fallos
includes/shortcodes.php, rankings.php, environment.php, forecast.php,
reservoirs.php, climate.php, climate-widgets.php
                      un fichero por familia de widgets
includes/blocks.php   registro de los bloques sobre los mismos callbacks
assets/blocks.js      lo que ofrece el editor de cada bloque
templates/<widget>.php    HTML de cada widget, sobreescribible desde el tema
includes/settings.php Ajustes > Snowy
includes/admin.php    menú Widgets Snowy
includes/updates.php  avisos de versión desde las releases de GitHub
```

Un bloque nuevo hay que darlo de alta en los dos sitios: en `SNOWY_WP_BLOCKS` de `includes/blocks.php` y en `assets/blocks.js`. Si falta en el JS, queda registrado pero no se puede insertar.

Para apuntar una instalación de pruebas a otra API, define `SNOWY_WP_API` en `wp-config.php` o usa el filtro `snowy_wp_api_base`.

## Publicar una versión

1. Sube la versión en la cabecera y en la constante `SNOWY_WP_VERSION` de `snowy-wp.php`, y en `Stable tag` y el changelog de `readme.txt`.
2. Fusiona a `main` y crea la etiqueta: `git tag v2.12.2 && git push origin v2.12.2`.
3. La etiqueta lanza `.github/workflows/release.yml`, que comprueba la sintaxis de cada fichero con `php -l`, empaqueta el zip con la carpeta `snowy-wp/` y lo publica como release.

Las webs con el plugin instalado ven la versión nueva en Plugins. La copia de La Rioja Meteo va dentro del repo `lariojameteo-wp` y hay que actualizarla allí.

## Documentación

Las notas internas del proyecto están en el repo de documentación de Snowy, en `docs/projects/snowy/repos/snowy-wp/`. La forma de los datos que pide el plugin está en el contrato público de la API, `https://api.snowy.es/openapi.json`.

## Licencia

GPLv2 o posterior. Ver [LICENSE](LICENSE). Las fuentes Snowy Sans y Snowy Serif de `assets/fonts` derivan de Geist y Fraunces y tienen licencia SIL Open Font License 1.1.
