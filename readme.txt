=== Snowy — datos meteorológicos en vivo ===
Contributors: snowyes
Tags: meteorologia, tiempo, estaciones, aemet, avisos
Requires at least: 6.0
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 2.14.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Shortcodes y bloques con datos en vivo de la red de estaciones de Snowy: extremos del día, rachas, avisos de AEMET y fichas de estación.

== Description ==

Publica en tu web datos meteorológicos medidos, no predicciones. El plugin
consulta la red de estaciones de Snowy y pinta cinco piezas, disponibles como
shortcode y como bloque de Gutenberg:

* Avisos de AEMET vigentes para hoy, mañana y pasado.
* Extremos del día: estaciones más cálidas y más frías.
* Tabla completa de estaciones con temperatura, máxima, mínima y humedad.
* Ranking de rachas de viento.
* Ficha de una estación concreta, para incrustar dentro de un artículo.
* Calidad del aire: índice europeo, PM2,5, PM10, ozono y NO₂.
* Polen: gramíneas, olivo, abedul, aliso, artemisa y ambrosía, con su nivel.
* Lluvia acumulada del día por estación.
* Ranking por cualquier variable de la red.
* Comparativa de varias estaciones enfrentadas.
* Previsión de polvo sahariano por días.
* Embalses de la región, con el porcentaje del conjunto y la variación semanal.
* Previsión por días de una localidad, con el consenso de ECMWF, GFS e ICON.
* Cuánto ha cambiado el clima del lugar desde 1950, sobre la serie de ERA5-Land.
* Clima de un punto o de una región entera (comunidad o provincia): calendario
  del año, mes a mes, si el último año fue extremo, serie anual con tendencia,
  franjas climáticas, veranos por décadas, antes y ahora, y la lluvia del año
  frente a la normal.

Se puede filtrar por región y los datos se cachean para no golpear la API en
cada visita. Si la API no responde, los widgets no pintan nada en vez de romper
la página.

= Se adapta a tu web =

El aspecto se puede cambiar a tres alturas, sin tocar el plugin:

* Ajustes > Snowy: color de acento, redondeo de las esquinas, tipografía (la de
  Snowy, la del tema o la del sistema), esquema claro, oscuro o automático, y una casilla para
  no cargar los estilos del plugin si tu tema los viste por su cuenta.
* Variables CSS con el prefijo `--snowy-` (texto, bordes, fondos, acento,
  redondeo, sombra, tipografía de texto y de títulos, y colores de subida, bajada y lluvia), que se
  definen en el tema sobre `:root` o sobre cualquier contenedor. Las clases
  `snowy-wp--dark`, `snowy-wp--light` y `snowy-wp--auto` cambian el esquema de
  una zona de la página.
* Plantillas: copia `templates/<widget>.php` del plugin a
  `<tu-tema>/snowy-wp/<widget>.php` y edítala. Se busca primero en el tema hijo.

Cada shortcode admite además `cabecera="no"`, `variante="compacta"`,
`esquema="claro|oscuro|auto"` y `clase="..."`, y los bloques los tienen en el
panel Apariencia. Para desarrolladores hay filtros sobre los datos
(`snowy_wp_widget_data`), el HTML (`snowy_wp_widget_html`), las clases
(`snowy_wp_widget_classes`), la plantilla (`snowy_wp_locate_template`), la hoja
(`snowy_wp_css`, `snowy_wp_css_tokens`, `snowy_wp_load_css`) y la URL de la API
(`snowy_wp_api_base`). La lista completa está en Widgets Snowy > Personalizar el
aspecto.

Cada widget lleva su atribución, y es obligatoria por la licencia de los datos:
quien la quite con una plantilla o un filtro incumple las condiciones de su clave.

= Hace falta una clave de API =

El plugin es libre, pero los datos no son públicos. Para usarlo necesitas una
clave de acceso a la API de Snowy. Solicítala en hola@snowy.es contando qué vas
a publicar y qué datos necesitas.

== Installation ==

1. Sube la carpeta del plugin a `/wp-content/plugins/`.
2. Actívalo en Plugins > Instalados.
3. Ve a Ajustes > Snowy e introduce tu clave de API.
4. Elige región si solo quieres una parte de la red.

Como alternativa a guardar la clave en la base de datos, se puede definir en
`wp-config.php`, y entonces tiene prioridad sobre la de los ajustes:

`define( 'SNOWY_API_KEY', 'sk_live_...' );`

Para apuntar una instalación de pruebas a otra API, define `SNOWY_WP_API` en
`wp-config.php` o usa el filtro `snowy_wp_api_base`.

== Frequently Asked Questions ==

= ¿La clave se ve desde el navegador del visitante? =

No. Las llamadas salen desde PHP con `wp_remote_get`, es decir, desde el
servidor. La clave no llega nunca al cliente.

= ¿Qué pasa si la API no responde? =

Los widgets devuelven cadena vacía y la página se sirve igual. Un fallo de la
API no puede tumbar tu web.

= ¿Puedo congelar los datos dentro de un artículo? =

Sí. Con `modo="snapshot"` los datos se guardan la primera vez que se renderiza
y a partir de ahí se pintan esos, con una nota indicando la fecha. Es lo que
evita que un artículo de hace un mes muestre la temperatura de hoy.

== Recursos de terceros ==

* Snowy Sans (`assets/fonts/SnowySans-*.woff2`) es Geist
  (https://github.com/vercel/geist-font), de The Geist Project Authors,
  renombrada, recortada al alfabeto latino y con dos alternativas de letra
  fijadas. Licencia SIL Open Font License 1.1, en `assets/fonts/SnowySans-OFL.txt`.
* Snowy Serif (`assets/fonts/SnowySerif.woff2`) es Fraunces
  (https://github.com/undercasetype/Fraunces), de The Fraunces Project Authors,
  renombrada, recortada al alfabeto latino y con sus ejes de suavidad fijados.
  Licencia SIL Open Font License 1.1, en `assets/fonts/SnowySerif-OFL.txt`.

Las fuentes se sirven desde el propio plugin, nunca desde un servicio externo.

== Changelog ==

= 2.14.0 =
* La cota de nieve pide siete días y trae las franjas de seis horas, con cuántos modelos tienen datos y cuántos prevén precipitación.

= 2.13.3 =
* El pie cita cada red con el texto que pide: AEMET, SAIH Ebro, SIAR, SIAR La Rioja y Meteocat.
* `[snowy_estacion]` ya no dice «medido por Snowy» en las estaciones de otras redes.

= 2.13.2 =
* `[snowy_prevision]`: los días van en una sola fila que se desliza cuando no caben, en lugar de una lista larga en el móvil.

= 2.13.1 =
* La previsión ya no llama «Hoy» al día anterior en el rato posterior a medianoche: los días pasados se descartan al pintar.

= 2.13.0 =
* Cada estación lleva el nombre de su red (AEMET, SIAR La Rioja, SAIH Ebro, Meteocat…) y el pie dice de qué redes salen los datos.
* `[snowy_estaciones]`: lluvia desde las 00:00 y racha máxima del día, columnas que se ordenan y «Sin sensor» en los
  pluviómetros, que no miden nada más.
* `[snowy_prevision]`: «1 de 3 modelos prevé lluvia» en lugar de «33 %», que se leía como una probabilidad, y el pie dice
  desde qué cantidad cuenta como lluvia y de qué modelo son los milímetros.

= 2.12.1 =
* Bloques «Snowy · Calidad del aire» y «Snowy · Polen» en el editor: estaban registrados como bloque pero no se podían insertar.

= 2.12.0 =
* Embalses: los totales de la cuenca, la comunidad o España y su nivel de llenado salen del engine (/reservoirs/groups, contrato 1.16.0), en vez de sumarlos aquí.

= 2.11.0 =
* Los rankings (`[snowy_ranking]`, `[snowy_lluvia]`, `[snowy_viento]` y `[snowy_extremos]`) salen del ranking del engine
  (`/stations/ranking`, contrato 1.9.0) en vez de ordenar los marcadores en PHP. Descartan las
  lecturas marcadas por el control de calidad y los valores imposibles, cuentan solo estaciones
  vivas (o con el resumen de hoy en máxima, mínima y racha) y dan las mismas cifras que snowy.es.
* La presión se ordena reducida al nivel del mar, comparable entre estaciones a distinta altura.

= 2.10.1 =
* En móvil, el nombre del día de la previsión ya no se parte («Miérco-les»): su columna pasa
  de 3,2 a 4,6 em.

= 2.10.0 =
* `snowy_wp_snow_line('ES-RI')` devuelve la cota de nieve de hoy y los cuatro días siguientes
  en una rejilla sobre la región (`/snow/line`), con la precipitación de cada punto. Caché de
  una hora con copia de seguridad.

= 2.9.1 =
* Las estaciones que no son de AEMET se etiquetan como de la red de Snowy («Snowy») en vez de
  «estación de aficionado». La red de origen no se nombra nunca.

= 2.9.0 =
* `snowy_wp_climate_places('ES-RI')` devuelve el clima de todos los municipios de una
  región en una sola llamada (`/climate/places`): cuánto se han calentado, sus heladas y
  días de calor de antes y de ahora, y el slug de su página en snowy.es/clima. Sustituye a
  pedir `snowy_wp_climate_summary` municipio a municipio.

= 2.8.0 =
* Estaciones y avisos se piden ya filtrados por región (`?region=`): el plugin deja de
  descargar la red entera para quedarse con una comunidad. Una estación con comunidad
  asignada se queda en la suya aunque su punto caiga en otra.
* `[snowy_prevision]` pide el consenso de ECMWF, GFS e ICON al engine
  (`/weather/forecast/consensus`) en una sola llamada, con la misma fórmula que antes.
* El nombre de región guardado en los ajustes se pasa a código con `/regions?name=`. Si no
  se resuelve, estaciones y avisos tiran de la última copia buena y se vuelve a intentar.
* Nueva función `snowy_wp_region_outline()` con el contorno simplificado de una región; guarda
  la última copia buena sin caducidad para que un tema no se quede sin él si la API falla.

= 2.7.1 =
* Los bloques aceptan el nivel del título (`nivel`), como ya hacían los shortcodes: opción
  «Nivel del título» en el panel Apariencia.

= 2.7.0 =
* Ocho widgets de clima, cada uno con shortcode, bloque y plantilla:
  `[snowy_clima_calendario]`, `[snowy_clima_meses]`, `[snowy_clima_extremo]`,
  `[snowy_clima_serie]`, `[snowy_clima_franjas]`, `[snowy_clima_veranos]`,
  `[snowy_clima_cambios]` y `[snowy_clima_lluvia]`.
* Todos admiten `region` (código ISO 3166-2 del catálogo de la API, como ES-RI
  para La Rioja): pintan la media de toda la región, ponderada por superficie,
  en vez de un punto. Sin región, `ubicacion`, `lat` y `lon` como hasta ahora.
* Gráficas en SVG pintadas en el servidor, con una tabla de datos para lectores
  de pantalla y las cifras en HTML para que nunca bajen de 12 px.
* Variables CSS nuevas para las escalas de datos: `--snowy-scale-1` a
  `--snowy-scale-10`, `--snowy-scale-neutral`, `--snowy-warm`, `--snowy-cold`,
  `--snowy-series` y `--snowy-trend`.
* Caché de 12 horas para el año en curso y de 7 días para la serie histórica.
* `[snowy_clima]` admite `region` y pide las vistas ligeras de la API
  (`/climate/summary` y `/climate/profile`) en vez de la celda entera; si el
  servidor todavía no las tiene, vuelve a la celda.
* Filtros nuevos: `snowy_wp_climate_data` y `snowy_wp_station_name`.

= 2.6.0 =
* Variables CSS públicas con el prefijo `--snowy-` para vestir los widgets desde
  el tema, y esquema oscuro: por ajuste, por widget o con una clase.
* Ajustes nuevos: redondeo, tipografía, esquema de color y no cargar los estilos.
* Plantillas sobreescribibles desde el tema en `<tema>/snowy-wp/<widget>.php`,
  para los catorce widgets.
* Atributos `cabecera`, `variante`, `esquema` y `clase` en todos los shortcodes,
  con su panel Apariencia en los bloques; los bloques respetan la clase CSS
  adicional del editor.
* Filtros sobre los datos, el HTML, las clases, la plantilla, la hoja y la URL
  de la API; `SNOWY_WP_API` se puede definir en `wp-config.php`.
* Aspecto por defecto nuevo, el de snowy.es: azul cobalto, títulos y cifras
  grandes en Snowy Serif y texto en Snowy Sans, el metadato bajo el título,
  esquinas de 6 px, sombra fina, avisos con los colores de AEMET y punto de
  color, red de cada estación con su punto y esquema oscuro con la paleta de
  la web. La tipografía del tema o la del sistema siguen en los ajustes.
* Las fuentes Snowy Sans (de Geist) y Snowy Serif (de Fraunces) van en
  `assets/fonts` con su licencia SIL Open Font License 1.1.

= 2.5.4 =
* Un día sin avisos de AEMET ya no muestra los del día anterior: una lista
  vacía es una respuesta válida y se guarda como tal, no como un fallo de la API.
* El actualizador solo instala el zip publicado en las releases de este repo.

= 2.5.3 =
* En móvil, las tablas de ranking (lluvia, temperatura, viento) ya no se
  desplazan en horizontal: cada fila muestra el nombre y la red a la izquierda
  y el valor a la derecha.

= 2.5.2 =
* Si la API de Snowy falla, la página ya no la espera: el fallo se recuerda
  cinco minutos y, mientras tanto, cada widget muestra su último dato bueno o
  no se pinta. El timeout baja de 6-8 s a 3 s.

= 2.5.1 =
* La previsión se lee mejor: en móvil, un día por línea en vez de una rejilla
  que ocupaba el doble; la confianza solo se marca cuando baja de alta, y la
  probabilidad de lluvia solo destaca cuando hay algo que esperar.

= 2.5.0 =
* Nuevos widgets: embalses, previsión por días y cambio climático del lugar.
* La previsión cruza tres modelos (ECMWF, GFS e ICON) y publica el acuerdo entre
  ellos: cuántos predicen lluvia y qué confianza tiene cada día.
* Colocación automática de un widget en entradas o páginas, con filtro por
  categoría, sin editarlas una a una.
* Los estilos ya no viajan en todas las páginas del sitio, solo en las que
  llevan un widget. Además se imprimían dos veces en cada página.

= 2.4.1 =
* Los estilos viajan con la página en vez de como fichero enlazado: los
  optimizadores que generan CSS único por página descartaban la hoja entera y
  los widgets salían sin formato.

= 2.4.0 =
* Nuevos widgets: lluvia acumulada, ranking por variable, comparativa de
  estaciones y polvo sahariano.

= 2.3.0 =
* La ficha de estación incluye la evolución de las últimas 24 horas.
* Aviso por correo y prueba en Salud del sitio cuando la clave deja de servir.
* Actualizaciones automáticas: el plugin ofrece las versiones nuevas en Plugins.
* Tres composiciones listas en la pestaña de patrones del editor.
* Color de acento configurable para que los widgets encajen con tu marca.

= 2.2.0 =
* El nivel del encabezado de cada widget es configurable: fijar h3 rompía el
  orden de encabezados del artículo donde se inserta.
* Correcciones de accesibilidad medidas con axe: contraste de las cabeceras de
  tabla y de la atribución, enlaces distinguibles sin depender del color y
  listas de definiciones bien formadas.
* El plugin cede el paso mientras siga activo «Snowy — datos de La Rioja», para
  poder migrar sin dejar la web a medias.

= 2.1.0 =
* Nuevos widgets de calidad del aire y de polen.
* El modo snapshot ya no anuncia "datos congelados" cuando no ha congelado nada,
  ni congela respuestas vacías o previsualizaciones.
* Los bloques exponen congelar, filtrar por estaciones y título, que antes solo
  estaban disponibles desde el shortcode.
* Los widgets aguantan una caída de la API sirviendo la última lectura buena.
* Blindaje de estilos frente al tema anfitrión y tablas desplazables en móvil.

= 2.0.0 =
* Primera versión distribuible: configuración por región, ajustes en el admin y
  traducciones.
* La clave de API se puede guardar desde Ajustes > Snowy, sin tocar wp-config.

= 1.0.0 =
* Versión interna con los cinco shortcodes y sus bloques.

== Upgrade Notice ==

= 2.10.1 =
Arreglo visual de la previsión en móvil.

= 2.10.0 =
Función nueva para la cota de nieve de una región. Nada cambia si no la usas.

= 2.9.1 =
La etiqueta de red de las estaciones no oficiales pasa a ser «Snowy».

= 2.9.0 =
Función nueva para el clima de todos los municipios de una región. Nada cambia si no la usas.

= 2.8.0 =
Los widgets piden a la API los datos ya filtrados por región y el consenso ya
calculado. Lo que se pinta no cambia.

= 2.7.1 =
Los bloques pueden elegir el nivel de su título. Nada cambia si no lo tocas.

= 2.7.0 =
Añade ocho widgets de clima para un punto o una región entera. Los widgets que
ya tienes no cambian.

= 2.6.0 =
Cambia el aspecto por defecto de los widgets: pasan a llevar el diseño de
snowy.es, con sus colores y su tipografía (Snowy Sans y Snowy Serif, servidas
desde el plugin). Si prefieres que sigan usando la letra de tu tema, elige «La
de mi tema» en Ajustes > Snowy > Tipografía. Colores, redondeo y sombra se
pueden ajustar ahí o con las variables CSS `--snowy-*`.
