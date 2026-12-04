( function ( blocks, element, serverSideRender, components, i18n ) {
	var el = element.createElement;
	var ServerSideRender = serverSideRender;
	var PanelBody = components.PanelBody;
	var RangeControl = components.RangeControl;
	var TextControl = components.TextControl;
	var ToggleControl = components.ToggleControl;
	var SelectControl = components.SelectControl;
	var InspectorControls = wp.blockEditor.InspectorControls;
	var __ = i18n.__;

	var icon = el(
		'svg',
		{ width: 24, height: 24, viewBox: '0 0 24 24' },
		el( 'path', {
			d: 'M6.5 19a4.5 4.5 0 0 1-.5-8.97A6 6 0 0 1 17.7 9.2 3.9 3.9 0 0 1 17.5 19h-11Z',
			fill: 'none',
			stroke: 'currentColor',
			strokeWidth: 1.6,
			strokeLinejoin: 'round',
		} )
	);

	// El modo se guarda como la misma cadena que acepta el shortcode, para que
	// bloque y shortcode compartan render_callback sin traducir nada por medio.
	var MODO = { VIVO: 'vivo', SNAPSHOT: 'snapshot' };

	var CONGELAR = {
		type: 'toggle',
		attr: 'modo',
		label: __( 'Congelar los datos', 'snowy-wp' ),
		help: __(
			'Guarda el dato tal y como está al publicar. Para artículos de actualidad, que no deben cambiar con el tiempo.',
			'snowy-wp'
		),
		toValue: function ( on ) {
			return on ? MODO.SNAPSHOT : MODO.VIVO;
		},
		fromValue: function ( v ) {
			return v === MODO.SNAPSHOT;
		},
	};

	var LUGAR_ATTRS = {
		region: { type: 'string', default: '' },
		ubicacion: { type: 'string', default: '' },
		lat: { type: 'string', default: '' },
		lon: { type: 'string', default: '' },
		nombre: { type: 'string', default: '' },
		titulo: { type: 'string', default: '' },
	};

	var LUGAR = [
		{
			type: 'text',
			attr: 'region',
			label: __( 'Región', 'snowy-wp' ),
			help: __( 'Código de la comunidad o la provincia, como ES-RI para La Rioja o ES-LO para la provincia. Con región se pinta la media de toda ella.', 'snowy-wp' ),
		},
		{
			type: 'text',
			attr: 'ubicacion',
			label: __( 'Localidad', 'snowy-wp' ),
			help: __( 'Sin región: identificador de la localidad en snowy.es. Vacío usa el centro de la red.', 'snowy-wp' ),
		},
		{ type: 'text', attr: 'lat', label: __( 'Latitud', 'snowy-wp' ) },
		{ type: 'text', attr: 'lon', label: __( 'Longitud', 'snowy-wp' ) },
	];

	var ANIO = { type: 'text', attr: 'anio', label: __( 'Año', 'snowy-wp' ), help: __( 'Vacío usa el año en curso.', 'snowy-wp' ) };

	var VARIABLE = {
		type: 'select',
		attr: 'variable',
		def: 'media',
		label: __( 'Temperatura', 'snowy-wp' ),
		options: [
			{ label: __( 'Media diaria', 'snowy-wp' ), value: 'media' },
			{ label: __( 'Media de máxima y mínima', 'snowy-wp' ), value: 'extremos' },
			{ label: __( 'Máxima', 'snowy-wp' ), value: 'maxima' },
			{ label: __( 'Mínima', 'snowy-wp' ), value: 'minima' },
		],
	};

	var CLIMA = [
		{ slug: 'calendario', title: __( 'Snowy · Clima: calendario del año', 'snowy-wp' ), description: __( 'Cada día del año frente a lo normal de su fecha.', 'snowy-wp' ), extra: [ ANIO ] },
		{ slug: 'meses', title: __( 'Snowy · Clima: mes a mes', 'snowy-wp' ), description: __( 'La temperatura de cada mes del año frente a 1991-2020.', 'snowy-wp' ), extra: [ ANIO ] },
		{ slug: 'extremo', title: __( 'Snowy · Clima: ¿año extremo?', 'snowy-wp' ), description: __( 'El último año completo dentro de la campana de 1991-2020.', 'snowy-wp' ), extra: [ { type: 'text', attr: 'anio', label: __( 'Año', 'snowy-wp' ), help: __( 'Vacío usa el último año completo.', 'snowy-wp' ) }, VARIABLE ] },
		{ slug: 'serie', title: __( 'Snowy · Clima: serie anual', 'snowy-wp' ), description: __( 'La temperatura de cada año desde 1950 y su tendencia.', 'snowy-wp' ), extra: [ VARIABLE ] },
		{
			slug: 'franjas',
			title: __( 'Snowy · Clima: franjas', 'snowy-wp' ),
			description: __( 'Una franja por año, del azul al rojo, con lo que ha subido la temperatura.', 'snowy-wp' ),
			extra: [
				VARIABLE,
				{ type: 'toggle', attr: 'cifra', def: 'si', label: __( 'Mostrar la cifra del cambio', 'snowy-wp' ), toValue: function ( on ) { return on ? 'si' : 'no'; }, fromValue: function ( v ) { return v !== 'no'; } },
			],
		},
		{ slug: 'veranos', title: __( 'Snowy · Clima: veranos por décadas', 'snowy-wp' ), description: __( 'Qué parte de los días de verano fue cálida para su fecha en cada década.', 'snowy-wp' ) },
		{ slug: 'cambios', title: __( 'Snowy · Clima: antes y ahora', 'snowy-wp' ), description: __( 'Temperatura, días de calor, noches tropicales y heladas: antes y ahora.', 'snowy-wp' ), extra: [ VARIABLE ] },
		{ slug: 'lluvia', title: __( 'Snowy · Clima: lluvia del año', 'snowy-wp' ), description: __( 'La lluvia del año frente a la normal, en los pluviómetros de la región.', 'snowy-wp' ), extra: [ ANIO ] },
	];

	var BLOQUES = [
		{
			name: 'snowy/avisos',
			title: __( 'Snowy · Avisos de AEMET', 'snowy-wp' ),
			description: __( 'Avisos vigentes para hoy, mañana y pasado.', 'snowy-wp' ),
			keywords: [ 'snowy', 'avisos', 'aemet', 'alertas' ],
			attributes: { modo: { type: 'string', default: MODO.VIVO } },
			panel: __( 'Opciones', 'snowy-wp' ),
			controls: [ CONGELAR ],
		},
		{
			name: 'snowy/estaciones',
			title: __( 'Snowy · Estaciones', 'snowy-wp' ),
			description: __( 'Tabla con las estaciones de la red y su dato actual.', 'snowy-wp' ),
			keywords: [ 'snowy', 'estaciones', 'temperatura' ],
			attributes: {
				modo: { type: 'string', default: MODO.VIVO },
				ids: { type: 'string', default: '' },
				titulo: { type: 'string', default: '' },
			},
			panel: __( 'Opciones', 'snowy-wp' ),
			controls: [
				{
					type: 'text',
					attr: 'titulo',
					label: __( 'Título', 'snowy-wp' ),
					help: __( 'Vacío usa el de la región configurada.', 'snowy-wp' ),
				},
				{
					type: 'text',
					attr: 'ids',
					label: __( 'Solo estas estaciones', 'snowy-wp' ),
					help: __(
						'Identificadores separados por comas. Vacío muestra todas. Los tienes en Widgets Snowy.',
						'snowy-wp'
					),
				},
				CONGELAR,
			],
		},
		{
			name: 'snowy/extremos',
			title: __( 'Snowy · Extremos del día', 'snowy-wp' ),
			description: __( 'Las estaciones más cálidas y más frías de hoy.', 'snowy-wp' ),
			keywords: [ 'snowy', 'extremos', 'maximas', 'minimas' ],
			attributes: { limite: { type: 'number', default: 8 } },
			panel: __( 'Opciones', 'snowy-wp' ),
			controls: [
				{
					type: 'range',
					attr: 'limite',
					label: __( 'Cuántas estaciones mostrar', 'snowy-wp' ),
					min: 3,
					max: 40,
				},
			],
		},
		{
			name: 'snowy/viento',
			title: __( 'Snowy · Rachas de viento', 'snowy-wp' ),
			description: __( 'Ranking de rachas máximas registradas hoy.', 'snowy-wp' ),
			keywords: [ 'snowy', 'viento', 'rachas' ],
			attributes: { limite: { type: 'number', default: 8 } },
			panel: __( 'Opciones', 'snowy-wp' ),
			controls: [
				{
					type: 'range',
					attr: 'limite',
					label: __( 'Cuántas estaciones mostrar', 'snowy-wp' ),
					min: 3,
					max: 40,
				},
			],
		},
		{
			name: 'snowy/lluvia',
			title: __( 'Snowy · Lluvia acumulada', 'snowy-wp' ),
			description: __( 'Acumulados del día de las estaciones que han recogido algo.', 'snowy-wp' ),
			keywords: [ 'snowy', 'lluvia', 'precipitacion', 'pluviometria' ],
			attributes: { limite: { type: 'number', default: 10 } },
			panel: __( 'Opciones', 'snowy-wp' ),
			controls: [
				{ type: 'range', attr: 'limite', label: __( 'Cuántas estaciones mostrar', 'snowy-wp' ), min: 3, max: 40 },
			],
		},
		{
			name: 'snowy/ranking',
			title: __( 'Snowy · Ranking', 'snowy-wp' ),
			description: __( 'Tabla ordenada por la variable que elijas.', 'snowy-wp' ),
			keywords: [ 'snowy', 'ranking', 'clasificacion' ],
			attributes: {
				variable: { type: 'string', default: 'temperatura' },
				limite: { type: 'number', default: 8 },
				titulo: { type: 'string', default: '' },
			},
			panel: __( 'Opciones', 'snowy-wp' ),
			controls: [
				{
					type: 'select',
					attr: 'variable',
					label: __( 'Variable', 'snowy-wp' ),
					options: [
						{ label: __( 'Temperatura actual', 'snowy-wp' ), value: 'temperatura' },
						{ label: __( 'Temperatura máxima', 'snowy-wp' ), value: 'maxima' },
						{ label: __( 'Temperatura mínima', 'snowy-wp' ), value: 'minima' },
						{ label: __( 'Lluvia acumulada', 'snowy-wp' ), value: 'lluvia' },
						{ label: __( 'Racha máxima', 'snowy-wp' ), value: 'racha' },
						{ label: __( 'Humedad', 'snowy-wp' ), value: 'humedad' },
						{ label: __( 'Presión', 'snowy-wp' ), value: 'presion' },
					],
				},
				{ type: 'range', attr: 'limite', label: __( 'Cuántas estaciones mostrar', 'snowy-wp' ), min: 3, max: 40 },
				{ type: 'text', attr: 'titulo', label: __( 'Título', 'snowy-wp' ), help: __( 'Vacío usa el de la variable.', 'snowy-wp' ) },
			],
		},
		{
			name: 'snowy/comparador',
			title: __( 'Snowy · Comparativa', 'snowy-wp' ),
			description: __( 'Dos o más estaciones enfrentadas en columnas.', 'snowy-wp' ),
			keywords: [ 'snowy', 'comparar', 'estaciones' ],
			attributes: {
				ids: { type: 'string', default: '' },
				titulo: { type: 'string', default: '' },
			},
			panel: __( 'Estaciones', 'snowy-wp' ),
			requires: 'ids',
			requiresHint: __( 'Indica al menos dos identificadores separados por comas en el panel lateral.', 'snowy-wp' ),
			controls: [
				{
					type: 'text',
					attr: 'ids',
					label: __( 'Identificadores', 'snowy-wp' ),
					help: __( 'Separados por comas. Los tienes en Widgets Snowy.', 'snowy-wp' ),
				},
				{ type: 'text', attr: 'titulo', label: __( 'Título', 'snowy-wp' ) },
			],
		},
		{
			name: 'snowy/calima',
			title: __( 'Snowy · Polvo sahariano', 'snowy-wp' ),
			description: __( 'Intensidad prevista de calima por días.', 'snowy-wp' ),
			keywords: [ 'snowy', 'calima', 'polvo', 'sahara' ],
			attributes: { dias: { type: 'number', default: 4 } },
			panel: __( 'Opciones', 'snowy-wp' ),
			controls: [
				{ type: 'range', attr: 'dias', label: __( 'Días a resumir', 'snowy-wp' ), min: 1, max: 5 },
			],
		},
		{
			name: 'snowy/aire',
			title: __( 'Snowy · Calidad del aire', 'snowy-wp' ),
			description: __(
				'Índice europeo con su nivel, más PM2,5, PM10, ozono y NO₂. Se ubica solo en el centro de tus estaciones.',
				'snowy-wp'
			),
			keywords: [ 'snowy', 'aire', 'calidad', 'contaminacion' ],
			attributes: {
				lat: { type: 'string', default: '' },
				lon: { type: 'string', default: '' },
			},
			panel: __( 'Punto', 'snowy-wp' ),
			controls: [
				{
					type: 'text',
					attr: 'lat',
					label: __( 'Latitud', 'snowy-wp' ),
					help: __( 'Vacío usa el centro de la región configurada.', 'snowy-wp' ),
				},
				{ type: 'text', attr: 'lon', label: __( 'Longitud', 'snowy-wp' ) },
			],
		},
		{
			name: 'snowy/polen',
			title: __( 'Snowy · Polen', 'snowy-wp' ),
			description: __(
				'Gramíneas, olivo, abedul, aliso, artemisa y ambrosía, con su nivel de riesgo.',
				'snowy-wp'
			),
			keywords: [ 'snowy', 'polen', 'alergia' ],
			attributes: {
				lat: { type: 'string', default: '' },
				lon: { type: 'string', default: '' },
				todos: { type: 'string', default: 'no' },
			},
			panel: __( 'Opciones', 'snowy-wp' ),
			controls: [
				{
					type: 'toggle',
					attr: 'todos',
					label: __( 'Listar también los que están a cero', 'snowy-wp' ),
					help: __( 'Por defecto solo salen los que tienen presencia.', 'snowy-wp' ),
					toValue: function ( on ) {
						return on ? 'si' : 'no';
					},
					fromValue: function ( v ) {
						return v === 'si';
					},
				},
				{
					type: 'text',
					attr: 'lat',
					label: __( 'Latitud', 'snowy-wp' ),
					help: __( 'Vacío usa el centro de la región configurada.', 'snowy-wp' ),
				},
				{ type: 'text', attr: 'lon', label: __( 'Longitud', 'snowy-wp' ) },
			],
		},
		{
			name: 'snowy/estacion',
			title: __( 'Snowy · Ficha de estación', 'snowy-wp' ),
			description: __(
				'Tarjeta con el dato de una estación concreta, para incrustar en un artículo.',
				'snowy-wp'
			),
			keywords: [ 'snowy', 'estacion', 'ficha' ],
			attributes: { id: { type: 'string', default: '' } },
			panel: __( 'Estación', 'snowy-wp' ),
			requires: 'id',
			requiresHint: __( 'Indica el identificador de la estación en el panel lateral.', 'snowy-wp' ),
			controls: [
				{
					type: 'text',
					attr: 'id',
					label: __( 'Identificador', 'snowy-wp' ),
					help: __( 'Los identificadores están listados en Widgets Snowy.', 'snowy-wp' ),
				},
			],
		},
		{
			name: 'snowy/embalses',
			title: __( 'Snowy · Embalses', 'snowy-wp' ),
			description: __( 'Agua embalsada de la región, con el desglose por embalse.', 'snowy-wp' ),
			keywords: [ 'snowy', 'embalses', 'pantanos', 'agua', 'sequia' ],
			attributes: {
				region: { type: 'string', default: '' },
				cuenca: { type: 'string', default: '' },
				limite: { type: 'number', default: 0 },
				lluvia: { type: 'string', default: 'si' },
				titulo: { type: 'string', default: '' },
			},
			panel: __( 'Opciones', 'snowy-wp' ),
			controls: [
				{
					type: 'text',
					attr: 'region',
					label: __( 'Comunidad autónoma', 'snowy-wp' ),
					help: __( 'Vacío usa la región configurada en Ajustes > Snowy.', 'snowy-wp' ),
				},
				{
					type: 'text',
					attr: 'cuenca',
					label: __( 'Cuenca', 'snowy-wp' ),
					help: __( 'Opcional, por ejemplo Ebro. Filtra dentro de la comunidad.', 'snowy-wp' ),
				},
				{
					type: 'range',
					attr: 'limite',
					label: __( 'Cuántos embalses listar', 'snowy-wp' ),
					min: 0,
					max: 40,
				},
				{
					type: 'toggle',
					attr: 'lluvia',
					label: __( 'Lluvia prevista en la cuenca', 'snowy-wp' ),
					help: __( 'Añade cuánta lluvia se espera sobre la cuenca en siete días.', 'snowy-wp' ),
					toValue: function ( on ) {
						return on ? 'si' : 'no';
					},
					fromValue: function ( v ) {
						return v !== 'no';
					},
				},
				{ type: 'text', attr: 'titulo', label: __( 'Título', 'snowy-wp' ) },
			],
		},
		{
			name: 'snowy/prevision',
			title: __( 'Snowy · Previsión', 'snowy-wp' ),
			description: __( 'Previsión por días con el consenso de ECMWF, GFS e ICON. Es modelo, no dato medido.', 'snowy-wp' ),
			keywords: [ 'snowy', 'prevision', 'tiempo', 'pronostico' ],
			attributes: {
				loc: { type: 'string', default: '' },
				nombre: { type: 'string', default: '' },
				dias: { type: 'number', default: 5 },
				titulo: { type: 'string', default: '' },
			},
			panel: __( 'Lugar', 'snowy-wp' ),
			controls: [
				{
					type: 'text',
					attr: 'loc',
					label: __( 'Localidad', 'snowy-wp' ),
					help: __( 'Identificador de la localidad en snowy.es, por ejemplo logrono-espana. Vacío usa el centro de la red.', 'snowy-wp' ),
				},
				{ type: 'range', attr: 'dias', label: __( 'Días', 'snowy-wp' ), min: 1, max: 10 },
				{ type: 'text', attr: 'nombre', label: __( 'Nombre a mostrar', 'snowy-wp' ) },
				{ type: 'text', attr: 'titulo', label: __( 'Título', 'snowy-wp' ) },
			],
		},
		{
			name: 'snowy/clima',
			title: __( 'Snowy · Cambio climático', 'snowy-wp' ),
			description: __( 'Cuánto ha cambiado el clima del lugar desde 1950, sobre ERA5-Land.', 'snowy-wp' ),
			keywords: [ 'snowy', 'clima', 'tendencia', 'era5' ],
			attributes: {
				region: { type: 'string', default: '' },
				loc: { type: 'string', default: '' },
				nombre: { type: 'string', default: '' },
				records: { type: 'string', default: 'si' },
				titulo: { type: 'string', default: '' },
			},
			panel: __( 'Lugar', 'snowy-wp' ),
			controls: [
				LUGAR[ 0 ],
				{
					type: 'text',
					attr: 'loc',
					label: __( 'Localidad', 'snowy-wp' ),
					help: __( 'Identificador de la localidad en snowy.es. Vacío usa el centro de la red.', 'snowy-wp' ),
				},
				{
					type: 'toggle',
					attr: 'records',
					label: __( 'Mostrar los récords', 'snowy-wp' ),
					toValue: function ( on ) {
						return on ? 'si' : 'no';
					},
					fromValue: function ( v ) {
						return v !== 'no';
					},
				},
				{ type: 'text', attr: 'nombre', label: __( 'Nombre a mostrar', 'snowy-wp' ) },
				{ type: 'text', attr: 'titulo', label: __( 'Título', 'snowy-wp' ) },
			],
		},
	].concat( CLIMA.map( function ( c ) {
		var attributes = Object.assign( {}, LUGAR_ATTRS );
		var controls = LUGAR.slice();
		( c.extra || [] ).forEach( function ( e ) {
			attributes[ e.attr ] = { type: 'string', default: e.def || '' };
			controls.push( e );
		} );
		controls.push( { type: 'text', attr: 'nombre', label: __( 'Nombre a mostrar', 'snowy-wp' ) } );
		controls.push( { type: 'text', attr: 'titulo', label: __( 'Título', 'snowy-wp' ) } );
		return {
			name: 'snowy/clima-' + c.slug,
			title: c.title,
			description: c.description,
			keywords: [ 'snowy', 'clima', 'era5' ].concat( c.keywords || [] ),
			attributes: attributes,
			panel: __( 'Lugar', 'snowy-wp' ),
			controls: controls,
		};
	} ) );

	function render( control, props ) {
		var value = props.attributes[ control.attr ];
		var set = function ( v ) {
			var patch = {};
			patch[ control.attr ] = control.toValue ? control.toValue( v ) : v;
			props.setAttributes( patch );
		};

		if ( control.type === 'range' ) {
			return el( RangeControl, {
				key: control.attr,
				label: control.label,
				value: value,
				min: control.min,
				max: control.max,
				onChange: set,
			} );
		}

		if ( control.type === 'select' ) {
			return el( SelectControl, {
				key: control.attr,
				label: control.label,
				value: value,
				options: control.options,
				onChange: set,
			} );
		}

		if ( control.type === 'toggle' ) {
			return el( ToggleControl, {
				key: control.attr,
				label: control.label,
				help: control.help,
				checked: control.fromValue( value ),
				onChange: set,
			} );
		}

		return el( TextControl, {
			key: control.attr,
			label: control.label,
			help: control.help,
			value: value,
			onChange: set,
		} );
	}

	var SI_NO = {
		toValue: function ( on ) {
			return on ? 'si' : 'no';
		},
		fromValue: function ( v ) {
			return v !== 'no';
		},
	};

	var APARIENCIA_ATTRS = {
		cabecera: { type: 'string', default: 'si' },
		variante: { type: 'string', default: '' },
		esquema: { type: 'string', default: '' },
		nivel: { type: 'string', default: '' },
	};

	var APARIENCIA = [
		{
			type: 'toggle',
			attr: 'cabecera',
			label: __( 'Mostrar la cabecera', 'snowy-wp' ),
			help: __( 'Quítala si el widget va bajo un título tuyo.', 'snowy-wp' ),
			toValue: SI_NO.toValue,
			fromValue: SI_NO.fromValue,
		},
		{
			type: 'select',
			attr: 'variante',
			label: __( 'Tamaño', 'snowy-wp' ),
			options: [
				{ label: __( 'Normal', 'snowy-wp' ), value: '' },
				{ label: __( 'Compacto', 'snowy-wp' ), value: 'compacta' },
			],
		},
		{
			type: 'select',
			attr: 'esquema',
			label: __( 'Esquema de color', 'snowy-wp' ),
			options: [
				{ label: __( 'El de los ajustes', 'snowy-wp' ), value: '' },
				{ label: __( 'Claro', 'snowy-wp' ), value: 'claro' },
				{ label: __( 'Oscuro', 'snowy-wp' ), value: 'oscuro' },
				{ label: __( 'Automático', 'snowy-wp' ), value: 'auto' },
			],
		},
		{
			type: 'select',
			attr: 'nivel',
			label: __( 'Nivel del título', 'snowy-wp' ),
			help: __( 'Para que encaje con los títulos de tu página.', 'snowy-wp' ),
			options: [
				{ label: __( 'El de los ajustes', 'snowy-wp' ), value: '' },
				{ label: 'H2', value: 'h2' },
				{ label: 'H3', value: 'h3' },
				{ label: 'H4', value: 'h4' },
			],
		},
	];

	BLOQUES.forEach( function ( b ) {
		b.attributes = Object.assign( {}, b.attributes, APARIENCIA_ATTRS );

		blocks.registerBlockType( b.name, {
			apiVersion: 2,
			title: b.title,
			description: b.description,
			icon: icon,
			category: 'widgets',
			keywords: b.keywords,
			attributes: b.attributes,
			edit: function ( props ) {
				var falta = b.requires && ! props.attributes[ b.requires ];

				return el(
					'div',
					wp.blockEditor.useBlockProps(),
					el(
						InspectorControls,
						{},
						el(
							PanelBody,
							{ title: b.panel },
							b.controls.map( function ( c ) {
								return render( c, props );
							} )
						),
						el(
							PanelBody,
							{ title: __( 'Apariencia', 'snowy-wp' ), initialOpen: false },
							APARIENCIA.map( function ( c ) {
								return render( c, props );
							} )
						)
					),
					falta
						? el(
								'p',
								{ style: { padding: '1rem', background: '#f6f7f7', margin: 0 } },
								b.requiresHint
						  )
						: el( ServerSideRender, { block: b.name, attributes: props.attributes } )
				);
			},
			save: function () {
				return null;
			},
		} );
	} );
} )( wp.blocks, wp.element, wp.serverSideRender, wp.components, wp.i18n );
