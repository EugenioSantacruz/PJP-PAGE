/**
 * Schema.gs — Definición, creación, evolución y seed inicial del Google Sheet
 * Pastoral Juvenil Parroquial (PJP) — Parroquia San José Obrero | CDE
 *
 * Ejecutar `setupSchema()` desde el editor de Google Apps Script
 * para crear o actualizar las 5 pestañas sin perder datos existentes.
 */

// Dejar vacío si el script está vinculado al Google Sheet (container-bound).
// Si es standalone, colocar aquí el ID del Spreadsheet o definir la propiedad de script SPREADSHEET_ID.
var SPREADSHEET_ID = '';

var SCHEMA_DEF = {
  Comunidades: {
    columns: [
      'id',
      'slug',
      'nombre',
      'capilla_zona',
      'estado_pastoral',
      'descripcion_corta',
      'historia',
      'dia_horario',
      'lugar_reunion',
      'coordinador_nombre',
      'whatsapp_contacto',
      'instagram',
      'imagen_url',
      'orden',
      'activo'
    ],
    publicColumns: [
      'id',
      'slug',
      'nombre',
      'capilla_zona',
      'estado_pastoral',
      'descripcion_corta',
      'historia',
      'dia_horario',
      'lugar_reunion',
      'instagram',
      'imagen_url',
      'orden',
      'activo'
    ],
    validations: {
      estado_pastoral: ['con_grupos', 'en_proyecto'],
      activo: [true, false]
    }
  },
  Grupos: {
    columns: [
      'id',
      'comunidad_id',
      'slug',
      'nombre',
      'sigla',
      'estado_historia',
      'orbita_rji',
      'anio_inicio',
      'anio_fin',
      'descripcion_corta',
      'historia',
      'actividades',
      'punto_encuentro',
      'dia_horario',
      'logo_url',
      'instagram',
      'link_grupo_wa',
      'orden',
      'activo'
    ],
    publicColumns: [
      'id',
      'comunidad_id',
      'slug',
      'nombre',
      'sigla',
      'estado_historia',
      'orbita_rji',
      'anio_inicio',
      'anio_fin',
      'descripcion_corta',
      'historia',
      'actividades',
      'punto_encuentro',
      'dia_horario',
      'logo_url',
      'instagram',
      'link_grupo_wa',
      'orden',
      'activo'
    ],
    validations: {
      estado_historia: ['activo', 'historico'],
      orbita_rji: [true, false],
      activo: [true, false]
    }
  },
  Censo_PJP: {
    columns: [
      'id',
      'fecha_registro',
      'nombre_completo',
      'fecha_nacimiento',
      'edad',
      'whatsapp',
      'comunidad_id',
      'comunidad_nombre',
      'grupo_id',
      'grupo_nombre',
      'antiguedad',
      'areas_interes',
      'estado',
      'notas_coord'
    ],
    publicColumns: [],
    validations: {
      antiguedad: [
        'Recién me sumo',
        'Menos de 6 meses',
        '6 meses a 1 año',
        '1 a 3 años',
        'Más de 3 años'
      ],
      estado: ['nuevo', 'verificado', 'contactado']
    }
  },
  Memorias_Sugerencias: {
    columns: [
      'id',
      'fecha_registro',
      'nombre_grupo',
      'comunidad_referencia',
      'epoca_aprox',
      'relato_notas',
      'enviado_por',
      'contacto_whatsapp',
      'estado_revision'
    ],
    publicColumns: [],
    validations: {
      estado_revision: ['pendiente', 'investigando', 'publicado', 'descartado']
    }
  },
  Config: {
    columns: ['clave', 'valor', 'tipo', 'descripcion', 'publico'],
    publicColumns: ['clave', 'valor', 'tipo', 'publico'],
    validations: {
      publico: [true, false]
    }
  },
  Panel_Grupos: {
    columns: [
      'id',
      'entidad_id',
      'slug',
      'nombre_corto',
      'nombre',
      'comunidad_nombre',
      'public_url',
      'lema_bienvenida',
      'aviso_semana',
      'cta_texto',
      'dia_principal',
      'horario_detalle',
      'lugar',
      'actividades_principales',
      'actividades_extra',
      'dinamica_encuentro',
      'logo_url',
      'color_primario',
      'color_acento',
      'color_fondo',
      'whatsapp_contacto',
      'instagram',
      'clave_acceso',
      'ultima_actualizacion'
    ],
    publicColumns: [
      'id',
      'entidad_id',
      'slug',
      'nombre_corto',
      'nombre',
      'comunidad_nombre',
      'public_url',
      'lema_bienvenida',
      'aviso_semana',
      'cta_texto',
      'dia_principal',
      'horario_detalle',
      'lugar',
      'actividades_principales',
      'actividades_extra',
      'dinamica_encuentro',
      'logo_url',
      'color_primario',
      'color_acento',
      'color_fondo',
      'whatsapp_contacto',
      'instagram',
      'ultima_actualizacion'
    ],
    validations: {
      dia_principal: ['Sábados', 'Domingos', 'Viernes', 'Miércoles']
    }
  }
};

var SEED_COMUNIDADES = [
  {
    id: 'COM-CENTRO',
    slug: 'centro-parroquial',
    nombre: 'Centro Parroquial',
    capilla_zona: 'Sede Parroquial San José Obrero',
    estado_pastoral: 'con_grupos',
    descripcion_corta: 'Comunidad sede de la parroquia, punto de encuentro y articulación pastoral de la PJP.',
    historia: 'En el Centro Parroquial laten distintas expresiones juveniles que acompañan la vida litúrgica, formativa y comunitaria de toda la parroquia.',
    dia_horario: 'Sábados y domingos (según grupo)',
    lugar_reunion: 'Salones del Centro Parroquial San José Obrero',
    coordinador_nombre: '',
    whatsapp_contacto: '',
    instagram: '',
    imagen_url: '',
    orden: 1,
    activo: true
  },
  {
    id: 'COM-CAACUPE',
    slug: 'virgen-de-caacupe',
    nombre: 'Virgen de Caacupé',
    capilla_zona: 'Capilla Virgen de Caacupé',
    estado_pastoral: 'con_grupos',
    descripcion_corta: 'Comunidad viva con identidad mariana y participación activa de sus jóvenes.',
    historia: 'La comunidad Virgen de Caacupé acompaña el caminar juvenil desde la cercanía barrial, la fe compartida y el servicio.',
    dia_horario: 'Fines de semana (a confirmar con el grupo)',
    lugar_reunion: 'Capilla Virgen de Caacupé',
    coordinador_nombre: '',
    whatsapp_contacto: '',
    instagram: '',
    imagen_url: '',
    orden: 2,
    activo: true
  },
  {
    id: 'COM-SANROQUE',
    slug: 'san-roque',
    nombre: 'San Roque',
    capilla_zona: 'Capilla San Roque',
    estado_pastoral: 'con_grupos',
    descripcion_corta: 'Comunidad comprometida con la formación, la música y el encuentro juvenil.',
    historia: 'En la capilla San Roque los jóvenes construyen un espacio fraterno de crecimiento humano, espiritual y comunitario.',
    dia_horario: 'Fines de semana (a confirmar con el grupo)',
    lugar_reunion: 'Capilla San Roque',
    coordinador_nombre: '',
    whatsapp_contacto: '',
    instagram: '',
    imagen_url: '',
    orden: 3,
    activo: true
  },
  {
    id: 'COM-SANMIGUEL',
    slug: 'san-miguel',
    nombre: 'San Miguel',
    capilla_zona: 'Capilla San Miguel',
    estado_pastoral: 'en_proyecto',
    descripcion_corta: 'Comunidad con proyecto juvenil en camino, abierta a jóvenes que quieran sumarse a construir.',
    historia: 'San Miguel forma parte de la red parroquial con el sueño cercano de consolidar su propio espacio juvenil.',
    dia_horario: 'Próximamente',
    lugar_reunion: 'Capilla San Miguel',
    coordinador_nombre: '',
    whatsapp_contacto: '',
    instagram: '',
    imagen_url: '',
    orden: 4,
    activo: true
  },
  {
    id: 'COM-FATIMA',
    slug: 'virgen-de-fatima',
    nombre: 'Virgen de Fátima',
    capilla_zona: 'Capilla Virgen de Fátima',
    estado_pastoral: 'en_proyecto',
    descripcion_corta: 'Comunidad con proyecto juvenil en camino, preparando nuevos encuentros para jóvenes del barrio.',
    historia: 'Virgen de Fátima camina junto a la PJP proyectando un nuevo grupo juvenil para su comunidad.',
    dia_horario: 'Próximamente',
    lugar_reunion: 'Capilla Virgen de Fátima',
    coordinador_nombre: '',
    whatsapp_contacto: '',
    instagram: '',
    imagen_url: '',
    orden: 5,
    activo: true
  }
];

var SEED_GRUPOS = [
  {
    id: 'GRP-REJ',
    comunidad_id: 'COM-CENTRO',
    slug: 'rej',
    nombre: 'REJ',
    sigla: 'REJ',
    estado_historia: 'activo',
    orbita_rji: true,
    anio_inicio: '',
    anio_fin: '',
    descripcion_corta: 'Grupo juvenil del Centro Parroquial vinculado a la espiritualidad ignaciana y a la Red Juvenil Ignaciana Paraguay (RJI).',
    historia: 'REJ camina en el Centro Parroquial promoviendo la espiritualidad ignaciana, el discernimiento, el servicio y la comunión con la RJI Paraguay.',
    actividades: 'Encuentros semanales, formación ignaciana, retiros y misión.',
    punto_encuentro: 'Centro Parroquial San José Obrero',
    dia_horario: 'A confirmar',
    logo_url: '/logos/rej.png',
    instagram: '',
    link_grupo_wa: '',
    orden: 1,
    activo: true
  },
  {
    id: 'GRP-MFCJ',
    comunidad_id: 'COM-CENTRO',
    slug: 'mfcj-san-jose-obrero',
    nombre: 'MFCJ Base San José Obrero',
    sigla: 'MFCJ',
    estado_historia: 'activo',
    orbita_rji: false,
    anio_inicio: '',
    anio_fin: '',
    descripcion_corta: 'Movimiento Familiar Cristiano Juvenil — Base San José Obrero, en el Centro Parroquial.',
    historia: 'El MFCJ Base San José Obrero acompaña a jóvenes desde los valores cristianos, la amistad y el compromiso familiar y parroquial.',
    actividades: 'Reuniones formativas, dinámicas comunitarias y actividades parroquiales.',
    punto_encuentro: 'Centro Parroquial San José Obrero',
    dia_horario: 'A confirmar',
    logo_url: '/logos/mfcj.png',
    instagram: '',
    link_grupo_wa: '',
    orden: 2,
    activo: true
  },
  {
    id: 'GRP-KAIROS',
    comunidad_id: 'COM-CAACUPE',
    slug: 'kairos',
    nombre: 'Kairós',
    sigla: 'Kairós',
    estado_historia: 'activo',
    orbita_rji: false,
    anio_inicio: '',
    anio_fin: '',
    descripcion_corta: 'Grupo juvenil de la comunidad Virgen de Caacupé.',
    historia: 'Kairós reúne a jóvenes de Virgen de Caacupé para compartir la fe, la alegría del encuentro y el servicio en la capilla.',
    actividades: 'Encuentros juveniles, animación comunitaria y jornadas solidarias.',
    punto_encuentro: 'Capilla Virgen de Caacupé',
    dia_horario: 'A confirmar',
    logo_url: '/logos/kairos.png',
    instagram: '',
    link_grupo_wa: '',
    orden: 3,
    activo: true
  },
  {
    id: 'GRP-ADC',
    comunidad_id: 'COM-SANROQUE',
    slug: 'adc',
    nombre: 'ADC',
    sigla: 'ADC',
    estado_historia: 'activo',
    orbita_rji: false,
    anio_inicio: '',
    anio_fin: '',
    descripcion_corta: 'Grupo juvenil de la comunidad San Roque.',
    historia: 'ADC impulsa la vida juvenil en la capilla San Roque fortaleciendo la fraternidad, la oración y el compromiso con el barrio.',
    actividades: 'Encuentros semanales, música, formación y servicio comunitario.',
    punto_encuentro: 'Capilla San Roque',
    dia_horario: 'A confirmar',
    logo_url: '/logos/adc.png',
    instagram: '',
    link_grupo_wa: '',
    orden: 4,
    activo: true
  }
];

var SEED_CONFIG = [
  {
    clave: 'censo_activo',
    valor: 'TRUE',
    tipo: 'boolean',
    descripcion: 'Habilita o pausa el formulario del Censo',
    publico: true
  },
  {
    clave: 'censo_mensaje_cierre',
    valor: 'El censo está cerrado temporalmente.',
    tipo: 'string',
    descripcion: 'Mensaje si censo_activo = FALSE',
    publico: true
  },
  {
    clave: 'areas_interes',
    valor: 'Música,Juegos,Formación,Comunicación,Informática',
    tipo: 'csv',
    descripcion: 'Opciones del Censo',
    publico: true
  },
  {
    clave: 'opciones_antiguedad',
    valor: 'Recién me sumo,Menos de 6 meses,6 meses a 1 año,1 a 3 años,Más de 3 años',
    tipo: 'csv',
    descripcion: 'Opciones del Censo',
    publico: true
  },
  {
    clave: 'memorias_sugerencias_activo',
    valor: 'TRUE',
    tipo: 'boolean',
    descripcion: 'Habilita el registro abierto en Memorias',
    publico: true
  },
  {
    clave: 'pjp_instagram',
    valor: '@pjpcde',
    tipo: 'string',
    descripcion: 'Red oficial de la PJP',
    publico: true
  },
  {
    clave: 'pjp_whatsapp_general',
    valor: '+595 973 442035',
    tipo: 'string',
    descripcion: 'Contacto general de la PJP',
    publico: true
  },
  {
    clave: 'pjp_admin_clave',
    valor: 'pjp2026',
    tipo: 'string',
    descripcion: 'Contraseña de Coordinación General PJP (acceso total)',
    publico: false
  }
];

var SEED_PANEL_GRUPOS = [
  {
    id: 'rej',
    entidad_id: 'GRP-REJ',
    slug: 'rej',
    nombre_corto: 'REJ',
    nombre: 'Grupo REJ',
    comunidad_nombre: 'Centro Parroquial',
    public_url: '/grupos/rej',
    lema_bienvenida: 'Grupo juvenil del Centro Parroquial vinculado a la espiritualidad ignaciana y a la Red Juvenil Ignaciana Paraguay (RJI).',
    aviso_semana: 'Este sábado tenemos encuentro especial de preparación para la jornada parroquial. Traé tu termo de tereré.',
    cta_texto: 'Completar Censo como integrante',
    dia_principal: 'Sábados',
    horario_detalle: '17:00 a 19:00 hs',
    lugar: 'Centro Parroquial San José Obrero',
    actividades_extra: JSON.stringify([
      { title: 'Ensayo de animación y cantos', when: 'Miércoles · 19:00 hs' },
      { title: 'Visita solidaria al barrio', when: 'Último domingo · 09:30 hs' }
    ]),
    color_primario: '#7C1D26',
    color_acento: '#581219',
    color_fondo: '#FBF7F7',
    clave_acceso: 'rej2026',
    ultima_actualizacion: ''
  },
  {
    id: 'mfcj',
    entidad_id: 'GRP-MFCJ',
    slug: 'mfcj-san-jose-obrero',
    nombre_corto: 'MFCJ',
    nombre: 'MFCJ Base San José Obrero',
    comunidad_nombre: 'Centro Parroquial',
    public_url: '/grupos/mfcj-san-jose-obrero',
    lema_bienvenida: 'Movimiento Familiar Cristiano Juvenil — Base San José Obrero, creciendo en amistad y valores.',
    aviso_semana: 'Inscripciones abiertas para el próximo encuentro zonal. Consultá con los coordinadores al finalizar la reunión.',
    cta_texto: 'Completar Censo como integrante',
    dia_principal: 'Sábados',
    horario_detalle: '16:30 a 18:30 hs',
    lugar: 'Centro Parroquial San José Obrero',
    actividades_extra: JSON.stringify([
      { title: 'Reunión de equipo de formación', when: 'Jueves · 19:30 hs' }
    ]),
    color_primario: '#0055A4',
    color_acento: '#116B34',
    color_fondo: '#F5F9FE',
    clave_acceso: 'mfcj2026',
    ultima_actualizacion: ''
  },
  {
    id: 'kairos',
    entidad_id: 'GRP-KAIROS',
    slug: 'kairos',
    nombre_corto: 'Kairós',
    nombre: 'Kairós',
    comunidad_nombre: 'Virgen de Caacupé',
    public_url: '/grupos/kairos',
    lema_bienvenida: 'Grupo juvenil de la comunidad Virgen de Caacupé viviendo el tiempo de Dios con alegría y servicio.',
    aviso_semana: 'Jornada de oración y compartir fraterno este fin de semana en la capilla.',
    cta_texto: 'Completar Censo como integrante',
    dia_principal: 'Sábados',
    horario_detalle: '17:30 a 19:30 hs',
    lugar: 'Capilla Virgen de Caacupé',
    actividades_extra: '[]',
    color_primario: '#B8550A',
    color_acento: '#8F3F06',
    color_fondo: '#FBF8F4',
    clave_acceso: 'kairos2026',
    ultima_actualizacion: ''
  },
  {
    id: 'adc',
    entidad_id: 'GRP-ADC',
    slug: 'adc',
    nombre_corto: 'ADC',
    nombre: 'Amigos de Cristo (ADC)',
    comunidad_nombre: 'San Roque',
    public_url: '/grupos/adc',
    lema_bienvenida: 'Grupo juvenil de la comunidad San Roque fortaleciendo la fraternidad, la música y el compromiso barrial.',
    aviso_semana: 'Ensayo de coro juvenil y preparación de dinámicas para el sábado.',
    cta_texto: 'Completar Censo como integrante',
    dia_principal: 'Sábados',
    horario_detalle: '17:30 a 19:00 hs',
    lugar: 'Capilla San Roque',
    actividades_extra: '[]',
    color_primario: '#6B3F7D',
    color_acento: '#C9641B',
    color_fondo: '#FAF7FC',
    clave_acceso: 'adc2026',
    ultima_actualizacion: ''
  },
  {
    id: 'sanmiguel',
    entidad_id: 'COM-SANMIGUEL',
    slug: 'san-miguel',
    nombre_corto: 'San Miguel',
    nombre: 'Jóvenes San Miguel',
    comunidad_nombre: 'San Miguel',
    public_url: '/comunidades/san-miguel',
    lema_bienvenida: 'Comunidad con proyecto juvenil en camino, abierta a jóvenes que quieran sumarse a construir.',
    aviso_semana: 'Convocatoria abierta para jóvenes de la Capilla San Miguel interesados en iniciar el grupo.',
    cta_texto: 'Anotarme en el Censo',
    dia_principal: 'Domingos',
    horario_detalle: '18:00 hs',
    lugar: 'Capilla San Miguel',
    actividades_extra: '[]',
    color_primario: '#0F4C5C',
    color_acento: '#1B7A9E',
    color_fondo: '#F6F8F7',
    clave_acceso: 'sanmiguel2026',
    ultima_actualizacion: ''
  },
  {
    id: 'fatima',
    entidad_id: 'COM-FATIMA',
    slug: 'virgen-de-fatima',
    nombre_corto: 'Fátima',
    nombre: 'Jóvenes Virgen de Fátima',
    comunidad_nombre: 'Virgen de Fátima',
    public_url: '/comunidades/virgen-de-fatima',
    lema_bienvenida: 'Comunidad con proyecto juvenil en camino, preparando nuevos encuentros para jóvenes del barrio.',
    aviso_semana: 'Sumate a las primeras reuniones organizativas en la Capilla Virgen de Fátima.',
    cta_texto: 'Anotarme en el Censo',
    dia_principal: 'Sábados',
    horario_detalle: '18:00 hs',
    lugar: 'Capilla Virgen de Fátima',
    actividades_extra: '[]',
    color_primario: '#0F4C5C',
    color_acento: '#78BE20',
    color_fondo: '#F6F8F7',
    clave_acceso: 'fatima2026',
    ultima_actualizacion: ''
  }
];

/**
 * Obtiene el Google Sheet activo o el configurado por ID.
 */
function getSpreadsheet_() {
  var propId = '';
  try {
    propId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID') || '';
  } catch (e) {
    propId = '';
  }

  var targetId = SPREADSHEET_ID || propId;
  var ss = targetId
    ? SpreadsheetApp.openById(targetId)
    : SpreadsheetApp.getActiveSpreadsheet();

  if (!ss) {
    throw new Error(
      'No se encontró un Google Sheet activo. Vinculá el script a un Sheet o definí SPREADSHEET_ID.'
    );
  }
  return ss;
}

/**
 * Provisiona y evoluciona las 5 tablas, formatos, validaciones y seed inicial.
 * Es idempotente: no borra datos ni duplica registros existentes.
 */
function setupSchema() {
  var ss = getSpreadsheet_();
  var sheetNames = Object.keys(SCHEMA_DEF);

  for (var i = 0; i < sheetNames.length; i++) {
    var name = sheetNames[i];
    var def = SCHEMA_DEF[name];
    var sheet = ensureSheetAndColumns_(ss, name, def.columns);
    applySheetFormatting_(sheet, def.columns.length);
    applyColumnValidations_(sheet, def.columns, def.validations || {});
  }

  seedByKey_(ss.getSheetByName('Comunidades'), SCHEMA_DEF.Comunidades.columns, SEED_COMUNIDADES, 'id');
  seedByKey_(ss.getSheetByName('Grupos'), SCHEMA_DEF.Grupos.columns, SEED_GRUPOS, 'id');
  seedByKey_(ss.getSheetByName('Config'), SCHEMA_DEF.Config.columns, SEED_CONFIG, 'clave');
  seedByKey_(ss.getSheetByName('Panel_Grupos'), SCHEMA_DEF.Panel_Grupos.columns, SEED_PANEL_GRUPOS, 'id');

  Logger.log('setupSchema() completado correctamente.');
  return { ok: true, sheets: sheetNames };
}

/**
 * Crea la pestaña si no existe y agrega solo las columnas faltantes al final.
 */
function ensureSheetAndColumns_(ss, sheetName, expectedColumns) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.getRange(1, 1, 1, expectedColumns.length).setValues([expectedColumns]);
    return sheet;
  }

  var lastCol = sheet.getLastColumn();
  if (lastCol === 0) {
    sheet.getRange(1, 1, 1, expectedColumns.length).setValues([expectedColumns]);
    return sheet;
  }

  var currentHeaders = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
    return String(h).trim();
  });

  var missing = [];
  for (var i = 0; i < expectedColumns.length; i++) {
    if (currentHeaders.indexOf(expectedColumns[i]) === -1) {
      missing.push(expectedColumns[i]);
    }
  }

  if (missing.length > 0) {
    sheet.getRange(1, lastCol + 1, 1, missing.length).setValues([missing]);
  }

  return sheet;
}

/**
 * Aplica estética consistente PJP en encabezados y congela fila 1.
 */
function applySheetFormatting_(sheet, totalColumns) {
  var cols = Math.max(sheet.getLastColumn(), totalColumns);
  var headerRange = sheet.getRange(1, 1, 1, cols);
  headerRange
    .setBackground('#0D4A4E')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setVerticalAlignment('middle');
  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 28);
}

/**
 * Aplica reglas de validación desplegable en columnas enum/boolean (filas 2..1000).
 */
function applyColumnValidations_(sheet, expectedColumns, validations) {
  var lastCol = sheet.getLastColumn();
  if (lastCol === 0) return;

  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
    return String(h).trim();
  });

  var maxRows = Math.max(sheet.getMaxRows() - 1, 500);
  var keys = Object.keys(validations);

  for (var i = 0; i < keys.length; i++) {
    var colName = keys[i];
    var colIdx = headers.indexOf(colName);
    if (colIdx === -1) continue;

    var values = validations[colName];
    var rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(values, true)
      .setAllowInvalid(false)
      .build();
    sheet.getRange(2, colIdx + 1, maxRows, 1).setDataValidation(rule);
  }
}

/**
 * Inserta registros seed únicamente si la clave única (`id` o `clave`) no existe aún.
 */
function seedByKey_(sheet, expectedColumns, rows, keyField) {
  if (!sheet || !rows || rows.length === 0) return;

  var headers = getSheetHeaders_(sheet);
  var keyIdx = headers.indexOf(keyField);
  if (keyIdx === -1) return;

  var existingKeys = {};
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    var keyValues = sheet.getRange(2, keyIdx + 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < keyValues.length; i++) {
      var val = String(keyValues[i][0] || '').trim();
      if (val) existingKeys[val] = true;
    }
  }

  var toInsert = [];
  for (var r = 0; r < rows.length; r++) {
    var record = rows[r];
    var recordKey = String(record[keyField] || '').trim();
    if (!recordKey || existingKeys[recordKey]) continue;

    var rowArray = buildRowFromRecord_(headers, record);
    toInsert.push(rowArray);
    existingKeys[recordKey] = true;
  }

  if (toInsert.length > 0) {
    sheet.getRange(sheet.getLastRow() + 1, 1, toInsert.length, headers.length).setValues(toInsert);
  }
}

/**
 * Devuelve los encabezados exactos de la fila 1 de una hoja.
 */
function getSheetHeaders_(sheet) {
  var lastCol = sheet.getLastColumn();
  if (lastCol === 0) return [];
  return sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
    return String(h).trim();
  });
}

/**
 * Construye una fila alineada por nombre exacto de columna.
 */
function buildRowFromRecord_(headers, record) {
  var row = [];
  for (var i = 0; i < headers.length; i++) {
    var col = headers[i];
    row.push(record.hasOwnProperty(col) && record[col] !== undefined ? record[col] : '');
  }
  return row;
}
