import {
  API_URL,
  SEED_COMUNIDADES,
  SEED_CONFIG,
  SEED_GRUPOS,
  type BootstrapResponse,
  type PanelGrupo,
} from '../data/seed';

export interface CensoPayload {
  action: 'censo';
  nombre_completo: string;
  fecha_nacimiento: string;
  whatsapp?: string;
  comunidad_id: string;
  grupo_id: string;
  antiguedad: string;
  areas_interes: string[];
}

export interface MemoriaSugerenciaPayload {
  action: 'memoria_sugerencia';
  nombre_grupo: string;
  comunidad_referencia?: string;
  epoca_aprox?: string;
  relato_notas: string;
  enviado_por?: string;
  contacto_whatsapp?: string;
}

export interface PanelLoginPayload {
  action: 'panel_login';
  entity_key: string;
  password: string;
}

export interface PanelSaveData {
  lema_bienvenida: string;
  aviso_semana: string;
  cta_texto: string;
  dia_principal: string;
  horario_detalle: string;
  lugar: string;
  actividades_principales: string;
  actividades_extra: Array<{ title: string; when: string }>;
  dinamica_encuentro: Array<{ tag: string; title: string; desc: string }>;
  logo_url?: string;
  color_primario: string;
  color_acento: string;
  color_fondo: string;
  whatsapp_contacto?: string;
  instagram?: string;
}

export interface PanelSavePayload {
  action: 'panel_save';
  auth_key?: string;
  entity_key: string;
  password: string;
  base_ultima_actualizacion?: string;
  force?: boolean;
  data: Partial<PanelSaveData>;
}

export interface PanelChangePasswordPayload {
  action: 'panel_change_password';
  entity_key: string;
  current_password: string;
  new_password: string;
}

export interface PanelCensoListPayload {
  action: 'panel_censo_list';
  auth_key?: string;
  entity_key: string;
  password: string;
}

export interface PanelCensoEstadoPayload {
  action: 'panel_censo_estado';
  auth_key?: string;
  entity_key: string;
  password: string;
  record_id: string;
  estado: 'nuevo' | 'verificado' | 'contactado';
}

export interface CensoParticipante {
  id: string;
  fecha_registro: string;
  nombre_completo: string;
  edad: number | string;
  whatsapp: string;
  comunidad_nombre: string;
  grupo_nombre: string;
  antiguedad: string;
  areas_interes: string;
  estado: 'nuevo' | 'verificado' | 'contactado';
}

export interface ApiPostResponse {
  ok: boolean;
  id?: string;
  message?: string;
  error?: string;
  code?: string;
  role?: 'pjp_admin' | 'group_admin';
  edad?: number;
  estado?: string;
  group?: PanelGrupo;
  participantes?: CensoParticipante[];
}

/**
 * Obtiene datos públicos desde Google Apps Script (?action=bootstrap).
 * En caso de fallo de red, retorna el seed local para que el sitio nunca quede vacío.
 */
export async function fetchBootstrap(): Promise<BootstrapResponse> {
  try {
    const res = await fetch(`${API_URL}?action=bootstrap`, {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as BootstrapResponse;
    if (!data || !data.ok) throw new Error('Respuesta inválida del servidor');
    return data;
  } catch {
    return {
      ok: false,
      fromFallback: true,
      config: SEED_CONFIG,
      comunidades: SEED_COMUNIDADES,
      grupos: SEED_GRUPOS,
    };
  }
}

/**
 * Envía formularios a Google Apps Script usando text/plain;charset=utf-8
 * para evitar preflight CORS (OPTIONS) en Apps Script.
 */
export async function postToApi<
  T extends
    | CensoPayload
    | MemoriaSugerenciaPayload
    | PanelLoginPayload
    | PanelSavePayload
    | PanelChangePasswordPayload
    | PanelCensoListPayload
    | PanelCensoEstadoPayload
>(
  payload: T
): Promise<ApiPostResponse> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`Error de conexión (${res.status}). Intentá nuevamente.`);
  }

  return (await res.json()) as ApiPostResponse;
}
