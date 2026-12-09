/**
 * Code.gs — API pública de la Plataforma Web PJP San José Obrero
 * Endpoints:
 *   GET  ?action=bootstrap
 *   POST { action: "censo", ... }
 *   POST { action: "memoria_sugerencia", ... }
 */

function doGet(e) {
  try {
    var params = (e && e.parameter) ? e.parameter : {};
    var action = String(params.action || '').trim();

    if (action === 'bootstrap') {
      return jsonResponse_(handleBootstrap_());
    }

    return jsonResponse_({
      ok: true,
      service: 'PJP San José Obrero API',
      endpoints: ['GET ?action=bootstrap', 'POST action=censo', 'POST action=memoria_sugerencia']
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : 'Error interno en doGet'
    });
  }
}

function doPost(e) {
  try {
    var rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '';
    if (!rawBody) {
      return jsonResponse_({ ok: false, error: 'Cuerpo de solicitud vacío.' });
    }

    var payload;
    try {
      payload = JSON.parse(rawBody);
    } catch (parseErr) {
      return jsonResponse_({ ok: false, error: 'JSON inválido en la solicitud.' });
    }

    var action = String(payload.action || '').trim();

    if (action === 'censo') {
      return jsonResponse_(handleCensoPost_(payload));
    }

    if (action === 'memoria_sugerencia') {
      return jsonResponse_(handleMemoriaSugerenciaPost_(payload));
    }

    if (action === 'panel_login') {
      return jsonResponse_(handlePanelLoginPost_(payload));
    }

    if (action === 'panel_save') {
      return jsonResponse_(handlePanelSavePost_(payload));
    }

    if (action === 'panel_change_password') {
      return jsonResponse_(handlePanelChangePasswordPost_(payload));
    }

    if (action === 'panel_censo_list') {
      return jsonResponse_(handlePanelCensoListPost_(payload));
    }

    if (action === 'panel_censo_estado') {
      return jsonResponse_(handlePanelCensoEstadoPost_(payload));
    }

    return jsonResponse_({
      ok: false,
      error: 'Acción no reconocida: ' + (action || '(vacía)')
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : 'Error interno en doPost'
    });
  }
}

/**
 * GET ?action=bootstrap
 * Devuelve config pública, comunidades activas y grupos activos
 * filtrando únicamente columnas con visibilidad Pública.
 */
function handleBootstrap_() {
  var ss = getSpreadsheet_();

  var configRows = readSheetObjects_(ss.getSheetByName('Config'));
  var config = {};
  for (var i = 0; i < configRows.length; i++) {
    var row = configRows[i];
    if (!toBoolean_(row.publico)) continue;
    var clave = String(row.clave || '').trim();
    if (!clave) continue;
    config[clave] = parseConfigValue_(row.valor, row.tipo);
  }
  if (!config.pjp_instagram || config.pjp_instagram === '@pjpsanjoseobrero') {
    config.pjp_instagram = '@pjpcde';
  }
  if (!config.pjp_whatsapp_general) {
    config.pjp_whatsapp_general = '+595 973 442035';
  }

  var comunidadesRaw = readSheetObjects_(ss.getSheetByName('Comunidades'));
  var comunidades = comunidadesRaw
    .filter(function (c) {
      return toBoolean_(c.activo);
    })
    .map(function (c) {
      return pickColumns_(c, SCHEMA_DEF.Comunidades.publicColumns);
    })
    .sort(function (a, b) {
      return (Number(a.orden) || 999) - (Number(b.orden) || 999);
    });

  var gruposRaw = readSheetObjects_(ss.getSheetByName('Grupos'));
  var grupos = gruposRaw
    .filter(function (g) {
      return toBoolean_(g.activo);
    })
    .map(function (g) {
      var pub = pickColumns_(g, SCHEMA_DEF.Grupos.publicColumns);
      pub.orbita_rji = toBoolean_(pub.orbita_rji);
      pub.activo = toBoolean_(pub.activo);
      return pub;
    })
    .sort(function (a, b) {
      return (Number(a.orden) || 999) - (Number(b.orden) || 999);
    });

  var panelSheet = ensurePanelGruposReady_(ss);
  var panelRaw = readSheetObjects_(panelSheet);
  var panelGrupos = panelRaw.map(function (p) {
    return pickColumns_(p, SCHEMA_DEF.Panel_Grupos.publicColumns);
  });

  return {
    ok: true,
    config: config,
    comunidades: comunidades,
    grupos: grupos,
    panel_grupos: panelGrupos
  };
}

/**
 * POST action=censo
 */
function handleCensoPost_(payload) {
  var ss = getSpreadsheet_();
  var configMap = readPublicConfigMap_(ss);
  if (configMap.censo_activo === false) {
    return {
      ok: false,
      code: 'CENSO_CLOSED',
      error: configMap.censo_mensaje_cierre || 'El censo está cerrado temporalmente.'
    };
  }

  var nombreCompleto = String(payload.nombre_completo || '').trim();
  var fechaNacimientoStr = String(payload.fecha_nacimiento || '').trim();
  var comunidadId = String(payload.comunidad_id || '').trim();
  var grupoId = String(payload.grupo_id || '').trim();
  var antiguedad = String(payload.antiguedad || '').trim();
  var whatsappRaw = String(payload.whatsapp || '').trim();
  var areasInteres = Array.isArray(payload.areas_interes)
    ? payload.areas_interes.map(function (x) { return String(x).trim(); }).filter(Boolean).join(', ')
    : String(payload.areas_interes || '').trim();

  if (!nombreCompleto || !fechaNacimientoStr || !comunidadId || !grupoId || !antiguedad) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      error: 'Completá todos los campos obligatorios del censo.'
    };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaNacimientoStr)) {
    return {
      ok: false,
      code: 'INVALID_DATE',
      error: 'La fecha de nacimiento debe tener formato YYYY-MM-DD.'
    };
  }

  var edad = calculateAge_(fechaNacimientoStr);
  if (edad < 8 || edad > 80) {
    return {
      ok: false,
      code: 'INVALID_AGE',
      error: 'Verificá tu fecha de nacimiento ingresada.'
    };
  }

  var whatsappNorm = normalizeWhatsapp_(whatsappRaw);
  var nombreNorm = normalizeName_(nombreCompleto);

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var censoSheet = ss.getSheetByName('Censo_PJP');
    if (!censoSheet) {
      throw new Error('La hoja Censo_PJP no existe. Ejecutá setupSchema() primero.');
    }

    var existingCenso = readSheetObjects_(censoSheet);
    for (var i = 0; i < existingCenso.length; i++) {
      var prev = existingCenso[i];
      if (whatsappNorm) {
        var prevWa = normalizeWhatsapp_(String(prev.whatsapp || ''));
        if (prevWa && prevWa === whatsappNorm) {
          return {
            ok: false,
            code: 'DUPLICATE',
            error: 'Ya existe un registro en el censo con ese número de WhatsApp.'
          };
        }
      } else {
        var prevName = normalizeName_(String(prev.nombre_completo || ''));
        var prevDob = formatDateCell_(prev.fecha_nacimiento);
        if (prevName && prevDob && prevName === nombreNorm && prevDob === fechaNacimientoStr) {
          return {
            ok: false,
            code: 'DUPLICATE',
            error: 'Ya existe un registro en el censo con tu nombre y fecha de nacimiento.'
          };
        }
      }
    }

    var comunidades = readSheetObjects_(ss.getSheetByName('Comunidades'));
    var comunidadObj = findByField_(comunidades, 'id', comunidadId);
    if (!comunidadObj) {
      return {
        ok: false,
        code: 'INVALID_COMUNIDAD',
        error: 'La comunidad seleccionada no es válida.'
      };
    }

    var grupoNombre = 'Comunidad en proyecto / Sin grupo';
    if (grupoId !== 'SIN_GRUPO' && grupoId !== 'EN_PROYECTO') {
      var grupos = readSheetObjects_(ss.getSheetByName('Grupos'));
      var grupoObj = findByField_(grupos, 'id', grupoId);
      if (!grupoObj) {
        return {
          ok: false,
          code: 'INVALID_GRUPO',
          error: 'El grupo seleccionado no es válido.'
        };
      }
      grupoNombre = String(grupoObj.nombre || grupoId);
    }

    var now = new Date();
    var recordId = generateRecordId_('CEN', now);

    appendRecordByColumnName_(censoSheet, {
      id: recordId,
      fecha_registro: now,
      nombre_completo: nombreCompleto,
      fecha_nacimiento: fechaNacimientoStr,
      edad: edad,
      whatsapp: whatsappNorm,
      comunidad_id: comunidadId,
      comunidad_nombre: String(comunidadObj.nombre || comunidadId),
      grupo_id: grupoId,
      grupo_nombre: grupoNombre,
      antiguedad: antiguedad,
      areas_interes: areasInteres,
      estado: 'nuevo',
      notas_coord: ''
    });

    return {
      ok: true,
      id: recordId,
      edad: edad,
      message: '¡Gracias por sumarte al Censo de la PJP San José Obrero!'
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Garantiza que la hoja Panel_Grupos exista y tenga los 6 grupos seed.
 */
function ensurePanelGruposReady_(ss) {
  var def = SCHEMA_DEF.Panel_Grupos;
  var sheet = ensureSheetAndColumns_(ss, 'Panel_Grupos', def.columns);
  if (sheet.getLastRow() <= 1) {
    applySheetFormatting_(sheet, def.columns.length);
    applyColumnValidations_(sheet, def.columns, def.validations || {});
    seedByKey_(sheet, def.columns, SEED_PANEL_GRUPOS, 'id');
  }
  return sheet;
}

/**
 * Garantiza que la clave pjp_admin_clave exista en Config (publico=FALSE) y la devuelve.
 */
function getPjpAdminPassword_(ss) {
  var cfgSheet = ss.getSheetByName('Config');
  if (!cfgSheet) return 'pjp2026';
  var rows = readSheetObjects_(cfgSheet);
  var found = findByField_(rows, 'clave', 'pjp_admin_clave');
  if (found && String(found.valor || '').trim()) {
    return String(found.valor).trim();
  }
  appendRecordByColumnName_(cfgSheet, {
    clave: 'pjp_admin_clave',
    valor: 'pjp2026',
    tipo: 'string',
    descripcion: 'Contraseña de Coordinación General PJP (acceso total)',
    publico: false
  });
  return 'pjp2026';
}

/**
 * Valida sesión de encargado:
 * - Si authKey === 'pjp', valida contra Config.pjp_admin_clave y otorga rol 'pjp_admin' (acceso total).
 * - Si authKey es un grupo, exige authKey === targetKey y valida contra Panel_Grupos.clave_acceso.
 */
function authorizePanelSession_(ss, authKey, targetKey, password) {
  var aKey = String(authKey || targetKey || '').trim();
  var tKey = String(targetKey || aKey).trim();
  var pass = String(password || '').trim();

  if (!aKey || !pass) {
    return { ok: false, code: 'UNAUTHORIZED', error: 'Sesión no válida. Volvé a iniciar sesión.' };
  }

  if (aKey === 'pjp') {
    var pjpPass = getPjpAdminPassword_(ss);
    if (pass !== pjpPass) {
      return { ok: false, code: 'INVALID_PASSWORD', error: 'La contraseña de Coordinación General PJP es incorrecta.' };
    }
    return { ok: true, role: 'pjp_admin', authKey: 'pjp', targetKey: tKey };
  }

  if (tKey && tKey !== 'all' && tKey !== aKey) {
    return { ok: false, code: 'FORBIDDEN', error: 'Solo podés administrar la página de tu propio grupo.' };
  }

  var panelSheet = ensurePanelGruposReady_(ss);
  var row = findByField_(readSheetObjects_(panelSheet), 'id', aKey);
  if (!row) {
    return { ok: false, code: 'NOT_FOUND', error: 'El grupo seleccionado no existe.' };
  }
  if (String(row.clave_acceso || '').trim() !== pass) {
    return {
      ok: false,
      code: 'INVALID_PASSWORD',
      error: 'La contraseña no coincide con ' + (row.nombre || aKey) + '.'
    };
  }

  return { ok: true, role: 'group_admin', authKey: aKey, targetKey: aKey, groupRow: row };
}

/**
 * POST action=panel_login
 * Valida la clave del encargado (grupo específico o 'pjp' general).
 */
function handlePanelLoginPost_(payload) {
  var entityKey = String(payload.entity_key || '').trim();
  var password = String(payload.password || '').trim();

  if (!entityKey || !password) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      error: 'Seleccioná tu grupo o coordinación e ingresá la contraseña.'
    };
  }

  var ss = getSpreadsheet_();
  var auth = authorizePanelSession_(ss, entityKey, entityKey, password);
  if (!auth.ok) return auth;

  return {
    ok: true,
    role: auth.role,
    group: auth.groupRow ? pickColumns_(auth.groupRow, SCHEMA_DEF.Panel_Grupos.publicColumns) : null
  };
}

/**
 * POST action=panel_save
 * Actualiza la configuración pública de un grupo en Panel_Grupos.
 */
function handlePanelSavePost_(payload) {
  var entityKey = String(payload.entity_key || '').trim();
  var authKey = String(payload.auth_key || entityKey).trim();
  var password = String(payload.password || '').trim();
  var data = payload.data || {};

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getSpreadsheet_();
    var auth = authorizePanelSession_(ss, authKey, entityKey, password);
    if (!auth.ok) return auth;

    var sheet = ensurePanelGruposReady_(ss);
    var headers = getSheetHeaders_(sheet);
    var idColIdx = headers.indexOf('id');
    if (idColIdx === -1) {
      throw new Error('Estructura inválida en Panel_Grupos.');
    }

    var lastRow = sheet.getLastRow();
    var targetRowNum = -1;
    if (lastRow >= 2) {
      var allValues = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
      for (var r = 0; r < allValues.length; r++) {
        if (String(allValues[r][idColIdx] || '').trim() === entityKey) {
          targetRowNum = r + 2;
          break;
        }
      }
    }

    if (targetRowNum === -1) {
      return { ok: false, code: 'NOT_FOUND', error: 'Grupo no encontrado en el Sheet.' };
    }

    var baseUpdatedAt = String(payload.base_ultima_actualizacion || '').trim();
    var forceSave = Boolean(payload.force);
    var updatedAtColIdx = headers.indexOf('ultima_actualizacion');
    if (baseUpdatedAt && !forceSave && updatedAtColIdx !== -1) {
      var rawServerVal = sheet.getRange(targetRowNum, updatedAtColIdx + 1).getValue();
      var serverMs = rawServerVal instanceof Date
        ? rawServerVal.getTime()
        : Date.parse(String(rawServerVal || '').trim());
      var baseMs = Date.parse(baseUpdatedAt);
      var hasConflict = !isNaN(serverMs) && !isNaN(baseMs)
        ? Math.abs(serverMs - baseMs) > 60000
        : String(rawServerVal || '').trim() !== '' &&
          String(rawServerVal || '').trim() !== baseUpdatedAt;
      if (hasConflict) {
        return {
          ok: false,
          code: 'CONFLICT',
          error: 'Otro dispositivo guardó cambios más recientes.'
        };
      }
    }

    var hasProp = function (obj, key) {
      return Object.prototype.hasOwnProperty.call(obj, key);
    };

    var updates = {
      ultima_actualizacion: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm')
    };

    if (hasProp(data, 'lema_bienvenida')) {
      updates.lema_bienvenida = String(data.lema_bienvenida || '').trim().slice(0, 140);
    }
    if (hasProp(data, 'aviso_semana')) {
      updates.aviso_semana = String(data.aviso_semana || '').trim().slice(0, 300);
    }
    if (hasProp(data, 'cta_texto')) {
      updates.cta_texto = String(data.cta_texto || '').trim().slice(0, 100);
    }
    if (hasProp(data, 'dia_principal')) {
      updates.dia_principal = String(data.dia_principal || '').trim();
    }
    if (hasProp(data, 'horario_detalle')) {
      updates.horario_detalle = String(data.horario_detalle || '').trim().slice(0, 80);
    }
    if (hasProp(data, 'lugar')) {
      updates.lugar = String(data.lugar || '').trim().slice(0, 120);
    }
    if (hasProp(data, 'actividades_principales')) {
      updates.actividades_principales = String(data.actividades_principales || '').trim().slice(0, 500);
    }
    if (hasProp(data, 'actividades_extra')) {
      updates.actividades_extra = typeof data.actividades_extra === 'string'
        ? data.actividades_extra
        : JSON.stringify(Array.isArray(data.actividades_extra) ? data.actividades_extra : []);
    }
    if (hasProp(data, 'dinamica_encuentro')) {
      updates.dinamica_encuentro = typeof data.dinamica_encuentro === 'string'
        ? data.dinamica_encuentro
        : JSON.stringify(Array.isArray(data.dinamica_encuentro) ? data.dinamica_encuentro : []);
    }
    if (hasProp(data, 'logo_url')) {
      var rawLogo = String(data.logo_url || '').trim().slice(0, 500);
      updates.logo_url = /^(https?:\/\/|\/logos\/)/i.test(rawLogo) ? rawLogo : '';
    }
    if (hasProp(data, 'color_primario')) {
      updates.color_primario = String(data.color_primario || '').trim().slice(0, 20);
    }
    if (hasProp(data, 'color_acento')) {
      updates.color_acento = String(data.color_acento || '').trim().slice(0, 20);
    }
    if (hasProp(data, 'color_fondo')) {
      updates.color_fondo = String(data.color_fondo || '').trim().slice(0, 20);
    }
    if (hasProp(data, 'whatsapp_contacto')) {
      updates.whatsapp_contacto = normalizeWhatsapp_(String(data.whatsapp_contacto || '').trim());
    }
    if (hasProp(data, 'instagram')) {
      var rawIg = String(data.instagram || '').trim()
        .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
        .replace(/\/.*$/, '')
        .replace(/^@+/, '');
      updates.instagram = rawIg ? '@' + rawIg : '';
    }

    var colKeys = Object.keys(updates);
    for (var i = 0; i < colKeys.length; i++) {
      var colName = colKeys[i];
      var colIdx = headers.indexOf(colName);
      if (colIdx !== -1) {
        sheet.getRange(targetRowNum, colIdx + 1).setValue(updates[colName]);
      }
    }

    var updatedRows = readSheetObjects_(sheet);
    var updatedObj = findByField_(updatedRows, 'id', entityKey);

    return {
      ok: true,
      message: 'Configuración guardada en Google Sheets.',
      group: pickColumns_(updatedObj, SCHEMA_DEF.Panel_Grupos.publicColumns)
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * POST action=panel_change_password
 * Permite al encargado cambiar su clave_acceso en Panel_Grupos verificando la clave actual.
 */
function handlePanelChangePasswordPost_(payload) {
  var entityKey = String(payload.entity_key || '').trim();
  var currentPassword = String(payload.current_password || '').trim();
  var newPassword = String(payload.new_password || '').trim();

  if (!entityKey || !currentPassword || !newPassword) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Completá la contraseña actual y la nueva.' };
  }
  if (newPassword.length < 4 || newPassword.length > 40) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'La nueva contraseña debe tener entre 4 y 40 caracteres.' };
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getSpreadsheet_();
    if (entityKey === 'pjp') {
      var curPjp = getPjpAdminPassword_(ss);
      if (curPjp !== currentPassword) {
        return { ok: false, code: 'INVALID_PASSWORD', error: 'La contraseña actual no es correcta.' };
      }
      var cfgSheet = ss.getSheetByName('Config');
      var cfgHeaders = getSheetHeaders_(cfgSheet);
      var kIdx = cfgHeaders.indexOf('clave');
      var vIdx = cfgHeaders.indexOf('valor');
      var cfgLast = cfgSheet.getLastRow();
      if (cfgLast >= 2) {
        var cfgVals = cfgSheet.getRange(2, 1, cfgLast - 1, cfgHeaders.length).getValues();
        for (var c = 0; c < cfgVals.length; c++) {
          if (String(cfgVals[c][kIdx] || '').trim() === 'pjp_admin_clave') {
            cfgSheet.getRange(c + 2, vIdx + 1).setValue(newPassword);
            return { ok: true, message: 'Contraseña de Coordinación General PJP actualizada.' };
          }
        }
      }
      return { ok: false, code: 'NOT_FOUND', error: 'No se encontró pjp_admin_clave en Config.' };
    }

    var sheet = ensurePanelGruposReady_(ss);
    var headers = getSheetHeaders_(sheet);
    var idColIdx = headers.indexOf('id');
    var passColIdx = headers.indexOf('clave_acceso');
    var lastRow = sheet.getLastRow();

    var targetRowNum = -1;
    var currentStored = '';
    if (lastRow >= 2) {
      var values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
      for (var r = 0; r < values.length; r++) {
        if (String(values[r][idColIdx] || '').trim() === entityKey) {
          targetRowNum = r + 2;
          currentStored = String(values[r][passColIdx] || '').trim();
          break;
        }
      }
    }

    if (targetRowNum === -1) {
      return { ok: false, code: 'NOT_FOUND', error: 'Grupo no encontrado.' };
    }
    if (currentStored !== currentPassword) {
      return { ok: false, code: 'INVALID_PASSWORD', error: 'La contraseña actual no es correcta.' };
    }

    sheet.getRange(targetRowNum, passColIdx + 1).setValue(newPassword);
    return { ok: true, message: 'Contraseña actualizada correctamente.' };
  } finally {
    lock.releaseLock();
  }
}

/**
 * POST action=panel_censo_list
 * Devuelve únicamente los participantes del grupo/comunidad autenticado (solo dentro del panel).
 */
function handlePanelCensoListPost_(payload) {
  var entityKey = String(payload.entity_key || '').trim();
  var authKey = String(payload.auth_key || entityKey).trim();
  var password = String(payload.password || '').trim();

  var ss = getSpreadsheet_();
  var auth = authorizePanelSession_(ss, authKey, entityKey, password);
  if (!auth.ok) return auth;

  var entidadId = '';
  if (auth.role === 'pjp_admin' && (!entityKey || entityKey === 'pjp' || entityKey === 'all')) {
    entidadId = 'ALL';
  } else {
    var targetObj = auth.groupRow || findByField_(readSheetObjects_(ensurePanelGruposReady_(ss)), 'id', entityKey);
    if (!targetObj) {
      return { ok: false, code: 'NOT_FOUND', error: 'Grupo no encontrado.' };
    }
    entidadId = String(targetObj.entidad_id || '').trim();
  }

  var censoSheet = ss.getSheetByName('Censo_PJP');
  var censoRows = readSheetObjects_(censoSheet);

  var filtered = [];
  for (var i = 0; i < censoRows.length; i++) {
    var row = censoRows[i];
    var matches = false;
    if (entidadId === 'ALL') {
      matches = true;
    } else if (entidadId.indexOf('GRP-') === 0) {
      matches = String(row.grupo_id || '').trim() === entidadId;
    } else if (entidadId.indexOf('COM-') === 0) {
      matches = String(row.comunidad_id || '').trim() === entidadId;
    }
    if (!matches) continue;

    filtered.push({
      id: String(row.id || ''),
      fecha_registro: row.fecha_registro ? formatDateCell_(row.fecha_registro) : '',
      nombre_completo: String(row.nombre_completo || ''),
      edad: Number(row.edad) || '',
      whatsapp: String(row.whatsapp || ''),
      comunidad_nombre: String(row.comunidad_nombre || ''),
      grupo_nombre: String(row.grupo_nombre || ''),
      antiguedad: String(row.antiguedad || ''),
      areas_interes: String(row.areas_interes || ''),
      estado: String(row.estado || 'nuevo')
    });
  }

  filtered.reverse();

  return {
    ok: true,
    entidad_id: entidadId,
    participantes: filtered
  };
}

/**
 * POST action=panel_censo_estado
 * Actualiza el estado (nuevo | verificado | contactado) de un participante perteneciente al grupo.
 */
function handlePanelCensoEstadoPost_(payload) {
  var entityKey = String(payload.entity_key || '').trim();
  var authKey = String(payload.auth_key || entityKey).trim();
  var password = String(payload.password || '').trim();
  var recordId = String(payload.record_id || '').trim();
  var newEstado = String(payload.estado || '').trim();

  if (['nuevo', 'verificado', 'contactado'].indexOf(newEstado) === -1) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Estado no válido.' };
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getSpreadsheet_();
    var auth = authorizePanelSession_(ss, authKey, entityKey, password);
    if (!auth.ok) return auth;

    var entidadId = auth.role === 'pjp_admin' ? 'ALL' : String(auth.groupRow.entidad_id || '').trim();
    var censoSheet = ss.getSheetByName('Censo_PJP');
    if (!censoSheet) return { ok: false, code: 'NOT_FOUND', error: 'Hoja Censo_PJP no encontrada.' };

    var headers = getSheetHeaders_(censoSheet);
    var idIdx = headers.indexOf('id');
    var grpIdx = headers.indexOf('grupo_id');
    var comIdx = headers.indexOf('comunidad_id');
    var estIdx = headers.indexOf('estado');
    if (idIdx === -1 || estIdx === -1) {
      throw new Error('Columnas faltantes en Censo_PJP.');
    }

    var lastRow = censoSheet.getLastRow();
    if (lastRow >= 2) {
      var values = censoSheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
      for (var r = 0; r < values.length; r++) {
        if (String(values[r][idIdx] || '').trim() === recordId) {
          var belongs =
            entidadId === 'ALL' ||
            (entidadId.indexOf('GRP-') === 0 && String(values[r][grpIdx] || '').trim() === entidadId) ||
            (entidadId.indexOf('COM-') === 0 && String(values[r][comIdx] || '').trim() === entidadId);
          if (!belongs) {
            return { ok: false, code: 'FORBIDDEN', error: 'El participante no pertenece a tu grupo.' };
          }
          censoSheet.getRange(r + 2, estIdx + 1).setValue(newEstado);
          return { ok: true, id: recordId, estado: newEstado };
        }
      }
    }
    return { ok: false, code: 'NOT_FOUND', error: 'Registro no encontrado.' };
  } finally {
    lock.releaseLock();
  }
}

/**
 * POST action=memoria_sugerencia
 */
function handleMemoriaSugerenciaPost_(payload) {
  var ss = getSpreadsheet_();
  var configMap = readPublicConfigMap_(ss);
  if (configMap.memorias_sugerencias_activo === false) {
    return {
      ok: false,
      code: 'MEMORIAS_CLOSED',
      error: 'El envío de sugerencias para Memorias está pausado temporalmente.'
    };
  }

  var nombreGrupo = String(payload.nombre_grupo || '').trim();
  var comunidadRef = String(payload.comunidad_referencia || '').trim();
  var epocaAprox = String(payload.epoca_aprox || '').trim();
  var relatoNotas = String(payload.relato_notas || '').trim();
  var enviadoPor = String(payload.enviado_por || '').trim();
  var contactoWa = normalizeWhatsapp_(String(payload.contacto_whatsapp || '').trim());

  if (!nombreGrupo || !relatoNotas) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      error: 'Indicá al menos el nombre del grupo y qué recordás de su historia.'
    };
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var memSheet = ss.getSheetByName('Memorias_Sugerencias');
    if (!memSheet) {
      throw new Error('La hoja Memorias_Sugerencias no existe. Ejecutá setupSchema() primero.');
    }

    var now = new Date();
    var recordId = generateRecordId_('MEM', now);

    appendRecordByColumnName_(memSheet, {
      id: recordId,
      fecha_registro: now,
      nombre_grupo: nombreGrupo,
      comunidad_referencia: comunidadRef,
      epoca_aprox: epocaAprox,
      relato_notas: relatoNotas,
      enviado_por: enviadoPor,
      contacto_whatsapp: contactoWa,
      estado_revision: 'pendiente'
    });

    return {
      ok: true,
      id: recordId,
      message: '¡Gracias por aportar a la memoria de los grupos de nuestra parroquia!'
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Garantiza que la hoja Panel_Grupos exista y tenga los 6 grupos seed.
 */
function ensurePanelGruposReady_(ss) {
  var def = SCHEMA_DEF.Panel_Grupos;
  var sheet = ensureSheetAndColumns_(ss, 'Panel_Grupos', def.columns);
  if (sheet.getLastRow() <= 1) {
    applySheetFormatting_(sheet, def.columns.length);
    applyColumnValidations_(sheet, def.columns, def.validations || {});
    seedByKey_(sheet, def.columns, SEED_PANEL_GRUPOS, 'id');
  }
  return sheet;
}

/**
 * Garantiza que la clave pjp_admin_clave exista en Config (publico=FALSE) y la devuelve.
 */
function getPjpAdminPassword_(ss) {
  var cfgSheet = ss.getSheetByName('Config');
  if (!cfgSheet) return 'pjp2026';
  var rows = readSheetObjects_(cfgSheet);
  var found = findByField_(rows, 'clave', 'pjp_admin_clave');
  if (found && String(found.valor || '').trim()) {
    return String(found.valor).trim();
  }
  appendRecordByColumnName_(cfgSheet, {
    clave: 'pjp_admin_clave',
    valor: 'pjp2026',
    tipo: 'string',
    descripcion: 'Contraseña de Coordinación General PJP (acceso total)',
    publico: false
  });
  return 'pjp2026';
}

/**
 * Valida sesión de encargado:
 * - Si authKey === 'pjp', valida contra Config.pjp_admin_clave y otorga rol 'pjp_admin' (acceso total).
 * - Si authKey es un grupo, exige authKey === targetKey y valida contra Panel_Grupos.clave_acceso.
 */
function authorizePanelSession_(ss, authKey, targetKey, password) {
  var aKey = String(authKey || targetKey || '').trim();
  var tKey = String(targetKey || aKey).trim();
  var pass = String(password || '').trim();

  if (!aKey || !pass) {
    return { ok: false, code: 'UNAUTHORIZED', error: 'Sesión no válida. Volvé a iniciar sesión.' };
  }

  if (aKey === 'pjp') {
    var pjpPass = getPjpAdminPassword_(ss);
    if (pass !== pjpPass) {
      return { ok: false, code: 'INVALID_PASSWORD', error: 'La contraseña de Coordinación General PJP es incorrecta.' };
    }
    return { ok: true, role: 'pjp_admin', authKey: 'pjp', targetKey: tKey };
  }

  if (tKey && tKey !== 'all' && tKey !== aKey) {
    return { ok: false, code: 'FORBIDDEN', error: 'Solo podés administrar la página de tu propio grupo.' };
  }

  var panelSheet = ensurePanelGruposReady_(ss);
  var row = findByField_(readSheetObjects_(panelSheet), 'id', aKey);
  if (!row) {
    return { ok: false, code: 'NOT_FOUND', error: 'El grupo seleccionado no existe.' };
  }
  if (String(row.clave_acceso || '').trim() !== pass) {
    return {
      ok: false,
      code: 'INVALID_PASSWORD',
      error: 'La contraseña no coincide con ' + (row.nombre || aKey) + '.'
    };
  }

  return { ok: true, role: 'group_admin', authKey: aKey, targetKey: aKey, groupRow: row };
}

/**
 * POST action=panel_login
 * Valida la clave del encargado (grupo específico o 'pjp' general).
 */
function handlePanelLoginPost_(payload) {
  var entityKey = String(payload.entity_key || '').trim();
  var password = String(payload.password || '').trim();

  if (!entityKey || !password) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      error: 'Seleccioná tu grupo o coordinación e ingresá la contraseña.'
    };
  }

  var ss = getSpreadsheet_();
  var auth = authorizePanelSession_(ss, entityKey, entityKey, password);
  if (!auth.ok) return auth;

  return {
    ok: true,
    role: auth.role,
    group: auth.groupRow ? pickColumns_(auth.groupRow, SCHEMA_DEF.Panel_Grupos.publicColumns) : null
  };
}

/**
 * POST action=panel_save
 * Actualiza la configuración pública de un grupo en Panel_Grupos.
 */
function handlePanelSavePost_(payload) {
  var entityKey = String(payload.entity_key || '').trim();
  var authKey = String(payload.auth_key || entityKey).trim();
  var password = String(payload.password || '').trim();
  var data = payload.data || {};

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getSpreadsheet_();
    var auth = authorizePanelSession_(ss, authKey, entityKey, password);
    if (!auth.ok) return auth;

    var sheet = ensurePanelGruposReady_(ss);
    var headers = getSheetHeaders_(sheet);
    var idColIdx = headers.indexOf('id');
    if (idColIdx === -1) {
      throw new Error('Estructura inválida en Panel_Grupos.');
    }

    var lastRow = sheet.getLastRow();
    var targetRowNum = -1;
    if (lastRow >= 2) {
      var allValues = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
      for (var r = 0; r < allValues.length; r++) {
        if (String(allValues[r][idColIdx] || '').trim() === entityKey) {
          targetRowNum = r + 2;
          break;
        }
      }
    }

    if (targetRowNum === -1) {
      return { ok: false, code: 'NOT_FOUND', error: 'Grupo no encontrado en el Sheet.' };
    }

    var baseUpdatedAt = String(payload.base_ultima_actualizacion || '').trim();
    var forceSave = Boolean(payload.force);
    var updatedAtColIdx = headers.indexOf('ultima_actualizacion');
    if (baseUpdatedAt && !forceSave && updatedAtColIdx !== -1) {
      var rawServerVal = sheet.getRange(targetRowNum, updatedAtColIdx + 1).getValue();
      var serverMs = rawServerVal instanceof Date
        ? rawServerVal.getTime()
        : Date.parse(String(rawServerVal || '').trim());
      var baseMs = Date.parse(baseUpdatedAt);
      var hasConflict = !isNaN(serverMs) && !isNaN(baseMs)
        ? Math.abs(serverMs - baseMs) > 60000
        : String(rawServerVal || '').trim() !== '' &&
          String(rawServerVal || '').trim() !== baseUpdatedAt;
      if (hasConflict) {
        return {
          ok: false,
          code: 'CONFLICT',
          error: 'Otro dispositivo guardó cambios más recientes.'
        };
      }
    }

    var hasProp = function (obj, key) {
      return Object.prototype.hasOwnProperty.call(obj, key);
    };

    var updates = {
      ultima_actualizacion: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm')
    };

    if (hasProp(data, 'lema_bienvenida')) {
      updates.lema_bienvenida = String(data.lema_bienvenida || '').trim().slice(0, 140);
    }
    if (hasProp(data, 'aviso_semana')) {
      updates.aviso_semana = String(data.aviso_semana || '').trim().slice(0, 300);
    }
    if (hasProp(data, 'cta_texto')) {
      updates.cta_texto = String(data.cta_texto || '').trim().slice(0, 100);
    }
    if (hasProp(data, 'dia_principal')) {
      updates.dia_principal = String(data.dia_principal || '').trim();
    }
    if (hasProp(data, 'horario_detalle')) {
      updates.horario_detalle = String(data.horario_detalle || '').trim().slice(0, 80);
    }
    if (hasProp(data, 'lugar')) {
      updates.lugar = String(data.lugar || '').trim().slice(0, 120);
    }
    if (hasProp(data, 'actividades_principales')) {
      updates.actividades_principales = String(data.actividades_principales || '').trim().slice(0, 500);
    }
    if (hasProp(data, 'actividades_extra')) {
      updates.actividades_extra = typeof data.actividades_extra === 'string'
        ? data.actividades_extra
        : JSON.stringify(Array.isArray(data.actividades_extra) ? data.actividades_extra : []);
    }
    if (hasProp(data, 'dinamica_encuentro')) {
      updates.dinamica_encuentro = typeof data.dinamica_encuentro === 'string'
        ? data.dinamica_encuentro
        : JSON.stringify(Array.isArray(data.dinamica_encuentro) ? data.dinamica_encuentro : []);
    }
    if (hasProp(data, 'logo_url')) {
      var rawLogo = String(data.logo_url || '').trim().slice(0, 500);
      updates.logo_url = /^(https?:\/\/|\/logos\/)/i.test(rawLogo) ? rawLogo : '';
    }
    if (hasProp(data, 'color_primario')) {
      updates.color_primario = String(data.color_primario || '').trim().slice(0, 20);
    }
    if (hasProp(data, 'color_acento')) {
      updates.color_acento = String(data.color_acento || '').trim().slice(0, 20);
    }
    if (hasProp(data, 'color_fondo')) {
      updates.color_fondo = String(data.color_fondo || '').trim().slice(0, 20);
    }
    if (hasProp(data, 'whatsapp_contacto')) {
      updates.whatsapp_contacto = normalizeWhatsapp_(String(data.whatsapp_contacto || '').trim());
    }
    if (hasProp(data, 'instagram')) {
      var rawIg = String(data.instagram || '').trim()
        .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
        .replace(/\/.*$/, '')
        .replace(/^@+/, '');
      updates.instagram = rawIg ? '@' + rawIg : '';
    }

    var colKeys = Object.keys(updates);
    for (var i = 0; i < colKeys.length; i++) {
      var colName = colKeys[i];
      var colIdx = headers.indexOf(colName);
      if (colIdx !== -1) {
        sheet.getRange(targetRowNum, colIdx + 1).setValue(updates[colName]);
      }
    }

    var updatedRows = readSheetObjects_(sheet);
    var updatedObj = findByField_(updatedRows, 'id', entityKey);

    return {
      ok: true,
      message: 'Configuración guardada en Google Sheets.',
      group: pickColumns_(updatedObj, SCHEMA_DEF.Panel_Grupos.publicColumns)
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * POST action=panel_change_password
 * Permite al encargado cambiar su clave_acceso en Panel_Grupos verificando la clave actual.
 */
function handlePanelChangePasswordPost_(payload) {
  var entityKey = String(payload.entity_key || '').trim();
  var currentPassword = String(payload.current_password || '').trim();
  var newPassword = String(payload.new_password || '').trim();

  if (!entityKey || !currentPassword || !newPassword) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Completá la contraseña actual y la nueva.' };
  }
  if (newPassword.length < 4 || newPassword.length > 40) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'La nueva contraseña debe tener entre 4 y 40 caracteres.' };
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getSpreadsheet_();
    if (entityKey === 'pjp') {
      var curPjp = getPjpAdminPassword_(ss);
      if (curPjp !== currentPassword) {
        return { ok: false, code: 'INVALID_PASSWORD', error: 'La contraseña actual no es correcta.' };
      }
      var cfgSheet = ss.getSheetByName('Config');
      var cfgHeaders = getSheetHeaders_(cfgSheet);
      var kIdx = cfgHeaders.indexOf('clave');
      var vIdx = cfgHeaders.indexOf('valor');
      var cfgLast = cfgSheet.getLastRow();
      if (cfgLast >= 2) {
        var cfgVals = cfgSheet.getRange(2, 1, cfgLast - 1, cfgHeaders.length).getValues();
        for (var c = 0; c < cfgVals.length; c++) {
          if (String(cfgVals[c][kIdx] || '').trim() === 'pjp_admin_clave') {
            cfgSheet.getRange(c + 2, vIdx + 1).setValue(newPassword);
            return { ok: true, message: 'Contraseña de Coordinación General PJP actualizada.' };
          }
        }
      }
      return { ok: false, code: 'NOT_FOUND', error: 'No se encontró pjp_admin_clave en Config.' };
    }

    var sheet = ensurePanelGruposReady_(ss);
    var headers = getSheetHeaders_(sheet);
    var idColIdx = headers.indexOf('id');
    var passColIdx = headers.indexOf('clave_acceso');
    var lastRow = sheet.getLastRow();

    var targetRowNum = -1;
    var currentStored = '';
    if (lastRow >= 2) {
      var values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
      for (var r = 0; r < values.length; r++) {
        if (String(values[r][idColIdx] || '').trim() === entityKey) {
          targetRowNum = r + 2;
          currentStored = String(values[r][passColIdx] || '').trim();
          break;
        }
      }
    }

    if (targetRowNum === -1) {
      return { ok: false, code: 'NOT_FOUND', error: 'Grupo no encontrado.' };
    }
    if (currentStored !== currentPassword) {
      return { ok: false, code: 'INVALID_PASSWORD', error: 'La contraseña actual no es correcta.' };
    }

    sheet.getRange(targetRowNum, passColIdx + 1).setValue(newPassword);
    return { ok: true, message: 'Contraseña actualizada correctamente.' };
  } finally {
    lock.releaseLock();
  }
}

/**
 * POST action=panel_censo_list
 * Devuelve únicamente los participantes del grupo/comunidad autenticado (solo dentro del panel).
 */
function handlePanelCensoListPost_(payload) {
  var entityKey = String(payload.entity_key || '').trim();
  var authKey = String(payload.auth_key || entityKey).trim();
  var password = String(payload.password || '').trim();

  var ss = getSpreadsheet_();
  var auth = authorizePanelSession_(ss, authKey, entityKey, password);
  if (!auth.ok) return auth;

  var entidadId = '';
  if (auth.role === 'pjp_admin' && (!entityKey || entityKey === 'pjp' || entityKey === 'all')) {
    entidadId = 'ALL';
  } else {
    var targetObj = auth.groupRow || findByField_(readSheetObjects_(ensurePanelGruposReady_(ss)), 'id', entityKey);
    if (!targetObj) {
      return { ok: false, code: 'NOT_FOUND', error: 'Grupo no encontrado.' };
    }
    entidadId = String(targetObj.entidad_id || '').trim();
  }

  var censoSheet = ss.getSheetByName('Censo_PJP');
  var censoRows = readSheetObjects_(censoSheet);

  var filtered = [];
  for (var i = 0; i < censoRows.length; i++) {
    var row = censoRows[i];
    var matches = false;
    if (entidadId === 'ALL') {
      matches = true;
    } else if (entidadId.indexOf('GRP-') === 0) {
      matches = String(row.grupo_id || '').trim() === entidadId;
    } else if (entidadId.indexOf('COM-') === 0) {
      matches = String(row.comunidad_id || '').trim() === entidadId;
    }
    if (!matches) continue;

    filtered.push({
      id: String(row.id || ''),
      fecha_registro: row.fecha_registro ? formatDateCell_(row.fecha_registro) : '',
      nombre_completo: String(row.nombre_completo || ''),
      edad: Number(row.edad) || '',
      whatsapp: String(row.whatsapp || ''),
      comunidad_nombre: String(row.comunidad_nombre || ''),
      grupo_nombre: String(row.grupo_nombre || ''),
      antiguedad: String(row.antiguedad || ''),
      areas_interes: String(row.areas_interes || ''),
      estado: String(row.estado || 'nuevo')
    });
  }

  filtered.reverse();

  return {
    ok: true,
    entidad_id: entidadId,
    participantes: filtered
  };
}

/**
 * POST action=panel_censo_estado
 * Actualiza el estado (nuevo | verificado | contactado) de un participante perteneciente al grupo.
 */
function handlePanelCensoEstadoPost_(payload) {
  var entityKey = String(payload.entity_key || '').trim();
  var authKey = String(payload.auth_key || entityKey).trim();
  var password = String(payload.password || '').trim();
  var recordId = String(payload.record_id || '').trim();
  var newEstado = String(payload.estado || '').trim();

  if (['nuevo', 'verificado', 'contactado'].indexOf(newEstado) === -1) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Estado no válido.' };
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getSpreadsheet_();
    var auth = authorizePanelSession_(ss, authKey, entityKey, password);
    if (!auth.ok) return auth;

    var entidadId = auth.role === 'pjp_admin' ? 'ALL' : String(auth.groupRow.entidad_id || '').trim();
    var censoSheet = ss.getSheetByName('Censo_PJP');
    if (!censoSheet) return { ok: false, code: 'NOT_FOUND', error: 'Hoja Censo_PJP no encontrada.' };

    var headers = getSheetHeaders_(censoSheet);
    var idIdx = headers.indexOf('id');
    var grpIdx = headers.indexOf('grupo_id');
    var comIdx = headers.indexOf('comunidad_id');
    var estIdx = headers.indexOf('estado');
    if (idIdx === -1 || estIdx === -1) {
      throw new Error('Columnas faltantes en Censo_PJP.');
    }

    var lastRow = censoSheet.getLastRow();
    if (lastRow >= 2) {
      var values = censoSheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
      for (var r = 0; r < values.length; r++) {
        if (String(values[r][idIdx] || '').trim() === recordId) {
          var belongs =
            entidadId === 'ALL' ||
            (entidadId.indexOf('GRP-') === 0 && String(values[r][grpIdx] || '').trim() === entidadId) ||
            (entidadId.indexOf('COM-') === 0 && String(values[r][comIdx] || '').trim() === entidadId);
          if (!belongs) {
            return { ok: false, code: 'FORBIDDEN', error: 'El participante no pertenece a tu grupo.' };
          }
          censoSheet.getRange(r + 2, estIdx + 1).setValue(newEstado);
          return { ok: true, id: recordId, estado: newEstado };
        }
      }
    }
    return { ok: false, code: 'NOT_FOUND', error: 'Registro no encontrado.' };
  } finally {
    lock.releaseLock();
  }
}

/* ==================== Helpers ==================== */

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function readSheetObjects_(sheet) {
  if (!sheet) return [];
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol === 0) return [];

  var values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  var headers = values[0].map(function (h) {
    return String(h).trim();
  });

  var result = [];
  for (var r = 1; r < values.length; r++) {
    var rowArr = values[r];
    var hasAny = false;
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      var key = headers[c];
      if (!key) continue;
      var val = rowArr[c];
      if (val !== '' && val !== null && val !== undefined) hasAny = true;
      obj[key] = val;
    }
    if (hasAny) result.push(obj);
  }
  return result;
}

function appendRecordByColumnName_(sheet, record) {
  var headers = getSheetHeaders_(sheet);
  if (headers.length === 0) {
    throw new Error('La hoja ' + sheet.getName() + ' no tiene encabezados.');
  }
  var row = buildRowFromRecord_(headers, record);
  sheet.appendRow(row);
}

function pickColumns_(obj, cols) {
  var out = {};
  for (var i = 0; i < cols.length; i++) {
    var key = cols[i];
    out[key] = obj.hasOwnProperty(key) ? obj[key] : '';
  }
  return out;
}

function readPublicConfigMap_(ss) {
  var rows = readSheetObjects_(ss.getSheetByName('Config'));
  var map = {};
  for (var i = 0; i < rows.length; i++) {
    var clave = String(rows[i].clave || '').trim();
    if (!clave) continue;
    map[clave] = parseConfigValue_(rows[i].valor, rows[i].tipo);
  }
  return map;
}

function parseConfigValue_(valor, tipo) {
  var t = String(tipo || '').trim().toLowerCase();
  if (t === 'boolean') return toBoolean_(valor);
  if (t === 'number') return Number(valor);
  if (t === 'csv') {
    return String(valor || '')
      .split(',')
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }
  return String(valor === null || valor === undefined ? '' : valor);
}

function toBoolean_(val) {
  if (val === true) return true;
  if (val === false) return false;
  var s = String(val || '').trim().toUpperCase();
  return s === 'TRUE' || s === '1' || s === 'SI' || s === 'SÍ';
}

function normalizeWhatsapp_(raw) {
  var digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10 && digits.indexOf('09') === 0) {
    return '595' + digits.substring(1);
  }
  if (digits.length === 9 && digits.indexOf('9') === 0) {
    return '595' + digits;
  }
  return digits;
}

function normalizeName_(name) {
  return String(name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function calculateAge_(yyyyMmDd) {
  var parts = yyyyMmDd.split('-');
  var year = parseInt(parts[0], 10);
  var month = parseInt(parts[1], 10) - 1;
  var day = parseInt(parts[2], 10);

  var today = new Date();
  var age = today.getFullYear() - year;
  var m = today.getMonth() - month;
  if (m < 0 || (m === 0 && today.getDate() < day)) {
    age--;
  }
  return age;
}

function formatDateCell_(val) {
  if (!val) return '';
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, Session.getScriptTimeZone() || 'America/Asuncion', 'yyyy-MM-dd');
  }
  return String(val).trim().substring(0, 10);
}

function findByField_(list, field, value) {
  for (var i = 0; i < list.length; i++) {
    if (String(list[i][field] || '').trim() === value) {
      return list[i];
    }
  }
  return null;
}

function generateRecordId_(prefix, date) {
  var tz = Session.getScriptTimeZone() || 'America/Asuncion';
  var ymd = Utilities.formatDate(date, tz, 'yyyyMMdd');
  var rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return prefix + '-' + ymd + '-' + rand;
}
