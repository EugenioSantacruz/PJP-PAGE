export const API_URL =
  'https://script.google.com/macros/s/AKfycbx6JCnBXRCavGIouHdbpGD0Eh9ytW1bjAR8uQ7G-uw3WxpD8aOAhQFHyu2rdJlROYM6/exec';

export interface Comunidad {
  id: string;
  slug: string;
  nombre: string;
  capilla_zona: string;
  estado_pastoral: 'con_grupos' | 'en_proyecto';
  descripcion_corta: string;
  historia: string;
  dia_horario: string;
  lugar_reunion: string;
  instagram: string;
  imagen_url: string;
  orden: number;
  activo: boolean;
}

export interface Grupo {
  id: string;
  comunidad_id: string;
  slug: string;
  nombre: string;
  sigla: string;
  estado_historia: 'activo' | 'historico';
  orbita_rji: boolean;
  anio_inicio: string | number;
  anio_fin: string | number;
  descripcion_corta: string;
  historia: string;
  actividades: string;
  punto_encuentro: string;
  dia_horario: string;
  logo_url: string;
  instagram: string;
  link_grupo_wa: string;
  orden: number;
  activo: boolean;
}

export interface PublicConfig {
  censo_activo: boolean;
  censo_mensaje_cierre: string;
  areas_interes: string[];
  opciones_antiguedad: string[];
  memorias_sugerencias_activo: boolean;
  pjp_instagram: string;
  pjp_whatsapp_general: string;
}

export interface PanelGrupo {
  id: string;
  entidad_id: string;
  slug: string;
  nombre_corto: string;
  nombre: string;
  comunidad_nombre: string;
  public_url: string;
  lema_bienvenida: string;
  aviso_semana: string;
  cta_texto: string;
  dia_principal: string;
  horario_detalle: string;
  lugar: string;
  actividades_principales?: string;
  actividades_extra: string;
  dinamica_encuentro?: string;
  logo_url?: string;
  color_primario: string;
  color_acento: string;
  color_fondo: string;
  whatsapp_contacto?: string;
  instagram?: string;
  ultima_actualizacion?: string;
}

export interface BootstrapResponse {
  ok: boolean;
  fromFallback?: boolean;
  config: PublicConfig;
  comunidades: Comunidad[];
  grupos: Grupo[];
  panel_grupos?: PanelGrupo[];
}

export const SEED_CONFIG: PublicConfig = {
  censo_activo: true,
  censo_mensaje_cierre: 'El censo está cerrado temporalmente.',
  areas_interes: ['Música', 'Juegos', 'Formación', 'Comunicación', 'Informática'],
  opciones_antiguedad: [
    'Recién me sumo',
    'Menos de 6 meses',
    '6 meses a 1 año',
    '1 a 3 años',
    'Más de 3 años',
  ],
  memorias_sugerencias_activo: true,
  pjp_instagram: '@pjpcde',
  pjp_whatsapp_general: '+595 973 442035',
};

export const SEED_COMUNIDADES: Comunidad[] = [
  {
    id: 'COM-CENTRO',
    slug: 'centro-parroquial',
    nombre: 'Centro Parroquial',
    capilla_zona: 'Sede Parroquial San José Obrero',
    estado_pastoral: 'con_grupos',
    descripcion_corta:
      'Comunidad sede de la parroquia, punto de encuentro y articulación pastoral de la PJP.',
    historia:
      'En el Centro Parroquial laten distintas expresiones juveniles que acompañan la vida litúrgica, formativa y comunitaria de toda la parroquia.',
    dia_horario: 'Sábados y domingos (según grupo)',
    lugar_reunion: 'Salones del Centro Parroquial San José Obrero',
    instagram: '',
    imagen_url: '/images/community_detail_activity.jpg',
    orden: 1,
    activo: true,
  },
  {
    id: 'COM-CAACUPE',
    slug: 'virgen-de-caacupe',
    nombre: 'Virgen de Caacupé',
    capilla_zona: 'Capilla Virgen de Caacupé',
    estado_pastoral: 'con_grupos',
    descripcion_corta:
      'Comunidad viva con identidad mariana y participación activa de sus jóvenes.',
    historia:
      'La comunidad Virgen de Caacupé acompaña el caminar juvenil desde la cercanía barrial, la fe compartida y el servicio.',
    dia_horario: 'Fines de semana (a confirmar con el grupo)',
    lugar_reunion: 'Capilla Virgen de Caacupé',
    instagram: '',
    imagen_url: '/images/community_detail_activity.jpg',
    orden: 2,
    activo: true,
  },
  {
    id: 'COM-SANROQUE',
    slug: 'san-roque',
    nombre: 'San Roque',
    capilla_zona: 'Capilla San Roque',
    estado_pastoral: 'con_grupos',
    descripcion_corta:
      'Comunidad comprometida con la formación, la música y el encuentro juvenil.',
    historia:
      'En la capilla San Roque los jóvenes construyen un espacio fraterno de crecimiento humano, espiritual y comunitario.',
    dia_horario: 'Fines de semana (a confirmar con el grupo)',
    lugar_reunion: 'Capilla San Roque',
    instagram: '',
    imagen_url: '/images/community_detail_activity.jpg',
    orden: 3,
    activo: true,
  },
  {
    id: 'COM-SANMIGUEL',
    slug: 'san-miguel',
    nombre: 'San Miguel',
    capilla_zona: 'Capilla San Miguel',
    estado_pastoral: 'en_proyecto',
    descripcion_corta:
      'Comunidad con proyecto juvenil en camino, abierta a jóvenes que quieran sumarse a construir.',
    historia:
      'San Miguel forma parte de la red parroquial con el sueño cercano de consolidar su propio espacio juvenil.',
    dia_horario: 'Próximamente',
    lugar_reunion: 'Capilla San Miguel',
    instagram: '',
    imagen_url: '/images/community_detail_activity.jpg',
    orden: 4,
    activo: true,
  },
  {
    id: 'COM-FATIMA',
    slug: 'virgen-de-fatima',
    nombre: 'Virgen de Fátima',
    capilla_zona: 'Capilla Virgen de Fátima',
    estado_pastoral: 'en_proyecto',
    descripcion_corta:
      'Comunidad con proyecto juvenil en camino, preparando nuevos encuentros para jóvenes del barrio.',
    historia:
      'Virgen de Fátima camina junto a la PJP proyectando un nuevo grupo juvenil para su comunidad.',
    dia_horario: 'Próximamente',
    lugar_reunion: 'Capilla Virgen de Fátima',
    instagram: '',
    imagen_url: '/images/community_detail_activity.jpg',
    orden: 5,
    activo: true,
  },
];

export const SEED_GRUPOS: Grupo[] = [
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
    descripcion_corta:
      'Grupo juvenil del Centro Parroquial vinculado a la espiritualidad ignaciana y a la Red Juvenil Ignaciana Paraguay (RJI).',
    historia:
      'REJ camina en el Centro Parroquial promoviendo la espiritualidad ignaciana, el discernimiento, el servicio y la comunión con la RJI Paraguay.',
    actividades: 'Encuentros semanales, formación ignaciana, retiros y misión.',
    punto_encuentro: 'Centro Parroquial San José Obrero',
    dia_horario: 'A confirmar',
    logo_url: '/logos/rej.png',
    instagram: '',
    link_grupo_wa: '',
    orden: 1,
    activo: true,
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
    descripcion_corta:
      'Movimiento Familiar Cristiano Juvenil — Base San José Obrero, en el Centro Parroquial.',
    historia:
      'El MFCJ Base San José Obrero acompaña a jóvenes desde los valores cristianos, la amistad y el compromiso familiar y parroquial.',
    actividades: 'Reuniones formativas, dinámicas comunitarias y actividades parroquiales.',
    punto_encuentro: 'Centro Parroquial San José Obrero',
    dia_horario: 'A confirmar',
    logo_url: '/logos/mfcj.png',
    instagram: '',
    link_grupo_wa: '',
    orden: 2,
    activo: true,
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
    historia:
      'Kairós reúne a jóvenes de Virgen de Caacupé para compartir la fe, la alegría del encuentro y el servicio en la capilla.',
    actividades: 'Encuentros juveniles, animación comunitaria y jornadas solidarias.',
    punto_encuentro: 'Capilla Virgen de Caacupé',
    dia_horario: 'A confirmar',
    logo_url: '/logos/kairos.png',
    instagram: '',
    link_grupo_wa: '',
    orden: 3,
    activo: true,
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
    historia:
      'ADC impulsa la vida juvenil en la capilla San Roque fortaleciendo la fraternidad, la oración y el compromiso con el barrio.',
    actividades: 'Encuentros semanales, música, formación y servicio comunitario.',
    punto_encuentro: 'Capilla San Roque',
    dia_horario: 'A confirmar',
    logo_url: '/logos/adc.png',
    instagram: '',
    link_grupo_wa: '',
    orden: 4,
    activo: true,
  },
];

// Grupos históricos de referencia visual (cuando aún no fueron cargados al Sheet)
export const SEED_HISTORICOS: Grupo[] = [
  {
    id: 'HIST-MEJ',
    comunidad_id: 'COM-CENTRO',
    slug: 'mej-historico',
    nombre: 'Movimiento Eucarístico Juvenil (MEJ)',
    sigla: 'MEJ',
    estado_historia: 'historico',
    orbita_rji: true,
    anio_inicio: 2006,
    anio_fin: 2016,
    descripcion_corta:
      'El Movimiento Eucarístico Juvenil fue durante años la puerta de entrada para adolescentes de la parroquia, sembrando el amor a la Eucaristía y amistad duradera.',
    historia:
      'Semilla de muchos coordinadores actuales que hoy siguen sirviendo en la PJP San José Obrero.',
    actividades: 'Formación eucarística, campamentos y servicio parroquial.',
    punto_encuentro: 'Centro Parroquial',
    dia_horario: 'Histórico',
    logo_url: '/logos/mej.png',
    instagram: '',
    link_grupo_wa: '',
    orden: 99,
    activo: true,
  },
  {
    id: 'HIST-JIM',
    comunidad_id: 'HISTORICO',
    slug: 'jim-historico',
    nombre: 'Jóvenes en Misión (JIM)',
    sigla: 'JIM',
    estado_historia: 'historico',
    orbita_rji: true,
    anio_inicio: 2011,
    anio_fin: 2019,
    descripcion_corta:
      'Recordado por sus misiones de Semana Santa, visitas casa por casa y animación infantil en las capillas más alejadas de la parroquia.',
    historia:
      'Huella misionera en la comunidad que inspiró la articulación entre capillas.',
    actividades: 'Misiones de Semana Santa, animación infantil y visitas barriales.',
    punto_encuentro: 'Capillas y barrios',
    dia_horario: 'Histórico',
    logo_url: '/logos/jim.png',
    instagram: '',
    link_grupo_wa: '',
    orden: 100,
    activo: true,
  },
];

export const GROUP_THEMES: Record<
  string,
  {
    badgeBg: string;
    badgeText: string;
    primaryText: string;
    primaryBg: string;
    primaryHover: string;
    surfaceSubtle: string;
    accentText: string;
    borderAccent: string;
  }
> = {
  'GRP-REJ': {
    badgeBg: 'bg-rej-primary-container',
    badgeText: 'text-rej-on-primary-container',
    primaryText: 'text-rej-primary',
    primaryBg: 'bg-rej-primary',
    primaryHover: 'hover:bg-rej-accent',
    surfaceSubtle: 'bg-rej-surface-subtle',
    accentText: 'text-rej-primary',
    borderAccent: 'border-rej-primary/30',
  },
  'GRP-MFCJ': {
    badgeBg: 'bg-mfcj-primary-container',
    badgeText: 'text-mfcj-on-primary-container',
    primaryText: 'text-mfcj-primary',
    primaryBg: 'bg-mfcj-primary',
    primaryHover: 'hover:bg-mfcj-accent',
    surfaceSubtle: 'bg-mfcj-surface-subtle',
    accentText: 'text-mfcj-primary',
    borderAccent: 'border-mfcj-primary/30',
  },
  'GRP-KAIROS': {
    badgeBg: 'bg-kairos-primary-container',
    badgeText: 'text-kairos-on-primary-container',
    primaryText: 'text-kairos-primary',
    primaryBg: 'bg-kairos-primary',
    primaryHover: 'hover:bg-kairos-accent',
    surfaceSubtle: 'bg-kairos-surface-subtle',
    accentText: 'text-kairos-primary',
    borderAccent: 'border-kairos-primary/30',
  },
  'GRP-ADC': {
    badgeBg: 'bg-adc-primary-container',
    badgeText: 'text-adc-on-primary-container',
    primaryText: 'text-adc-primary',
    primaryBg: 'bg-adc-primary',
    primaryHover: 'hover:bg-adc-accent',
    surfaceSubtle: 'bg-adc-surface-subtle',
    accentText: 'text-adc-primary',
    borderAccent: 'border-adc-primary/30',
  },
};

export interface EncuentroMomento {
  tag: string;
  title: string;
  desc: string;
}

export const ENCUENTRO_MOMENTOS: Record<string, EncuentroMomento[]> = {
  'GRP-REJ': [
    {
      tag: '01 · Tereré y patio',
      title: 'Acogida fraterna',
      desc: 'Nos recibimos en el salón parroquial con mate o tereré, charla abierta y dinámicas para integrarnos desde el primer minuto.',
    },
    {
      tag: '02 · Espiritualidad ignaciana',
      title: 'Evangelio y discernimiento',
      desc: 'Compartimos un tema de vida y fe a la luz del Evangelio, buscando descubrir dónde nos llama Dios hoy como jóvenes.',
    },
    {
      tag: '03 · Pausa y red RJI',
      title: 'Oración y misión',
      desc: 'Cerramos con una pausa ignaciana y coordinamos nuestras acciones solidarias y encuentros junto a la Red Juvenil Ignaciana.',
    },
  ],
  'GRP-MFCJ': [
    {
      tag: '01 · Espíritu de familia',
      title: 'Bienvenida cercana',
      desc: 'Arrancamos compartiendo cómo estuvo la semana en un clima de amistad, juegos y música juvenil.',
    },
    {
      tag: '02 · Valores cristianos',
      title: 'Formación y diálogo',
      desc: 'Conversamos en grupos pequeños sobre familia, amistad y compromiso cristiano en el día a día.',
    },
    {
      tag: '03 · Servicio parroquial',
      title: 'Oración y compromiso',
      desc: 'Rezamos juntos y organizamos el servicio en las actividades litúrgicas y solidarias de la parroquia.',
    },
  ],
  'GRP-KAIROS': [
    {
      tag: '01 · Alegría del Área 3',
      title: 'Reencuentro y dinámicas',
      desc: 'Nos encontramos en la Capilla Virgen de Caacupé para recibir a quienes llegan por primera vez con cantos y dinámicas.',
    },
    {
      tag: '02 · El tiempo de Dios',
      title: 'Reflexión compartida',
      desc: 'Profundizamos juntos en la Palabra y compartimos experiencias reales de estudio, trabajo y fe en el barrio.',
    },
    {
      tag: '03 · Corazón mariano',
      title: 'Oración y gestos solidarios',
      desc: 'Cerramos con oración bajo el amparo de la Virgen de Caacupé y planificamos ayudas comunitarias en la zona.',
    },
  ],
  'GRP-ADC': [
    {
      tag: '01 · Música y patio',
      title: 'Bienvenida con guitarra',
      desc: 'Nos reunimos en la Capilla San Roque con juegos al aire libre, mate o tereré y ensayo de cantos juveniles.',
    },
    {
      tag: '02 · Crecer en Cristo',
      title: 'Tema y escucha',
      desc: 'Abordamos un tema formativo cercano a la realidad juvenil, escuchándonos con respeto y alegría.',
    },
    {
      tag: '03 · Fraternidad en acción',
      title: 'Oración y servicio',
      desc: 'Finalizamos con un momento de oración y preparamos las actividades de animación y servicio en San Roque.',
    },
  ],
  'COM-SANMIGUEL': [
    {
      tag: '01 · Primer paso',
      title: 'Tereré y escucha en el barrio',
      desc: 'Nos juntamos en la Capilla San Miguel para conocernos entre jóvenes de la zona y compartir inquietudes.',
    },
    {
      tag: '02 · En construcción',
      title: 'Soñamos el nuevo grupo',
      desc: 'Definimos juntos horarios, intereses y actividades para dar forma estable al espacio juvenil de San Miguel.',
    },
    {
      tag: '03 · Red parroquial',
      title: 'Caminando con la PJP',
      desc: 'Nos integramos con las demás comunidades de San José Obrero en retiros, pascuas y misiones.',
    },
  ],
  'COM-FATIMA': [
    {
      tag: '01 · Primer paso',
      title: 'Encuentro abierto',
      desc: 'Abrimos las puertas de la Capilla Virgen de Fátima para recibir a jóvenes del barrio con ganas de sumarse.',
    },
    {
      tag: '02 · En construcción',
      title: 'Armamos comunidad',
      desc: 'Compartimos dinámicas, oración sencilla y organizamos los primeros encuentros juveniles de la capilla.',
    },
    {
      tag: '03 · Red parroquial',
      title: 'Unidos a toda la PJP',
      desc: 'Caminamos acompañados por la PJP San José Obrero para consolidar nuestro propio grupo juvenil.',
    },
  ],
  DEFAULT: [
    {
      tag: '01 · Acogida',
      title: 'Bienvenida y tereré',
      desc: 'Recibimos a quienes llegan por primera vez con dinámicas cortas, música y charla en comunidad.',
    },
    {
      tag: '02 · Formación',
      title: 'Tema y reflexión grupal',
      desc: 'Conversamos sobre vida cotidiana, fe y Evangelio escuchando la voz de cada joven.',
    },
    {
      tag: '03 · Misión',
      title: 'Oración y servicio',
      desc: 'Cerramos con un momento de oración y coordinamos proyectos solidarios o litúrgicos de la semana.',
    },
  ],
};
