# Proyecto: Plataforma Web de la Pastoral Juvenil Parroquial (PJP) San José Obrero

**Estado:** Esquemas y contrato de API cerrados (listo para implementar)  
**Identidad:** Pastoral Juvenil Parroquial (PJP) — Parroquia San José Obrero | CDE  
**Stack:** Astro + Tailwind CSS (Frontend) | Google Apps Script + Google Sheets (Backend y BD)

## 1. Descripción del proyecto

Plataforma web pública de la **Pastoral Juvenil Parroquial (PJP) San José Obrero** con una identidad editorial, juvenil y comunitaria unificada bajo un mismo sistema de diseño. Presenta la red completa de las **5 comunidades** de la parroquia y sus grupos juveniles, su vínculo con la **Red Juvenil Ignaciana Paraguay (RJI)**, un **Censo de Grupos Juveniles** para relevar quiénes forman parte hoy de la PJP, y un espacio narrativo de **Memorias de los Grupos** para honrar tanto a los grupos actuales como a los históricos.

La estructura sigue la jerarquía real de la pastoral (**PJP → Comunidades → Grupos**) respaldada por Google Sheets y Google Apps Script con creación y evolución automática de tablas.

## 2. Stack técnico y sistema de diseño

| Capa | Tecnología | Propósito |
| :--- | :--- | :--- |
| **Frontend** | Astro + Tailwind CSS | Generación estática ultrarrápida, páginas de detalle por comunidad/grupo y transiciones fluidas |
| **Hosting** | Vercel o GitHub Pages | Despliegue automático, HTTPS, URL limpia y vista previa personalizada (Open Graph) en WhatsApp |
| **Backend (API)** | Google Apps Script (`doGet` / `doPost`) | Provisionar tablas, servir datos públicos, recibir respuestas del Censo y sugerencias de Memorias |
| **Base de datos** | Google Sheets | Almacenamiento editable y accesible para el equipo de coordinación (creado por script) |

### Decisiones técnicas y de UX cerradas

* **Esquema gestionado por código (`Schema.gs`):** Todas las hojas, encabezados, formatos y datos iniciales (*seed* de las 5 comunidades y los 4 grupos actuales) se crean y actualizan automáticamente desde `setupSchema()`. El backend lee y escribe mapeando por **nombre exacto de columna** (`snake_case`), nunca por índice fijo, y ante nuevas columnas agrega solo los encabezados faltantes sin tocar datos existentes.
* **Manejo de CORS en `POST`:** Desde Astro se envían los formularios con `Content-Type: text/plain;charset=utf-8` y cuerpo `JSON.stringify(...)`, evitando peticiones *preflight* (`OPTIONS`) en Apps Script.
* **Experiencia de envío (*cold start*):** Botón con estado de carga (*spinner* minimalista + "Enviando...") y bloqueo de doble clic para absorber los 1–3 segundos de arranque en frío.
* **Identidad gráfica y animaciones (Stitch):**
  * Sistema de diseño unificado (`PJP San José Obrero - Sistema de Diseño`), paleta del logo PJP (`#0D4A4E`, `#5F9E16`, `#157A8C`, `#FFFFFF`, `#F6F8F7`), sin emojis y sin colores neón.
  * Piezas gráficas desde la carpeta [LOGOS en Google Drive](https://drive.google.com/drive/folders/1pMukrpJF0vH_Civlbc4Xbe0sgeYrVkFO).
  * Animaciones del logo PJP y caminante (`Logo PJP — Animación de Carga`, `Loader PJP — Anillo Circular`, `Loader PJP — Caminante y Logo Difuminado`, `Personaje Caminando — SVG Animado`), respetando `sessionStorage` y `prefers-reduced-motion`.

## 3. Estructura del Sitio (Páginas y Vistas)

1. **Página Principal (`Landing`):** Identidad de la PJP San José Obrero, red completa de las 5 comunidades (`Centro Parroquial`, `Virgen de Caacupé`, `San Roque`, `San Miguel` y `Virgen de Fátima`) y sección dedicada a la **Red Juvenil Ignaciana Paraguay (RJI)**.
2. **Páginas de Detalle por Comunidad y Grupo:** Vistas informativas propias para historia, actividades, identidad y puntos de encuentro (`Centro Parroquial — REJ`, `Centro Parroquial — MFCJ Base San José Obrero`, `Virgen de Caacupé — Kairós`, `San Roque — ADC`, detalle de comunidad). Para `San Miguel` y `Virgen de Fátima`, se mostrará su estado de **comunidad con proyecto juvenil en camino**.
3. **Censo de Grupos Juveniles:** Formulario oficial para relevar quiénes integran hoy la PJP, con selector de grupo dinámico según la comunidad elegida y número de WhatsApp opcional para contacto.
4. **Memorias de los Grupos:** Espacio narrativo en dos momentos (*"Hoy continúan la historia"* y *"Pero todo tiene su comienzo"*), cerrando con un **registro abierto** para avisar si falta algún grupo por contar.

## 4. Esquemas de Datos — Google Sheets (`Schema.gs`)

Los nombres de columna en `snake_case` coinciden 1 a 1 con las claves JSON de la API. La columna **Visibilidad** define qué datos viajan al frontend público (`Público`) y cuáles quedan protegidos en el Sheet (`Interno`).

### Tabla 1: `Comunidades`

Almacena las 5 comunidades de la PJP. Se precarga con `seed`: `Centro Parroquial`, `Virgen de Caacupé`, `San Roque`, `San Miguel` y `Virgen de Fátima`.

| Columna | Tipo | Oblig. | Visibilidad | Notas / Valores |
| :--- | :--- | :--- | :--- | :--- |
| `id` | string | Sí | Público | Ej. `COM-CENTRO`, `COM-CAACUPE`, `COM-SANROQUE`, `COM-SANMIGUEL`, `COM-FATIMA` |
| `slug` | string | Sí | Público | Ruta URL limpia (ej. `centro-parroquial`, `san-miguel`) |
| `nombre` | string | Sí | Público | Nombre oficial de la comunidad |
| `capilla_zona` | string | No | Público | Referencia geográfica o capilla |
| `estado_pastoral` | enum | Sí | Público | `con_grupos` \| `en_proyecto` (`San Miguel` y `Virgen de Fátima` usan `en_proyecto`) |
| `descripcion_corta` | string | Sí | Público | Bajada breve para tarjeta y vista de detalle |
| `historia` | string | No | Público | Texto narrativo para la página de detalle |
| `dia_horario` | string | No | Público | Horario general de encuentro |
| `lugar_reunion` | string | No | Público | Punto de encuentro |
| `coordinador_nombre` | string | No | Interno | Uso de coordinación PJP |
| `whatsapp_contacto` | string | No | Interno | Teléfono del referente de la comunidad |
| `instagram` | string | No | Público | Usuario o URL de Instagram |
| `imagen_url` | string | No | Público | Foto o imagen representativa |
| `orden` | number | Sí | Público | Orden de aparición (1 al 5) |
| `activo` | boolean | Sí | Público | `TRUE` / `FALSE` |

### Tabla 2: `Grupos`

Almacena tanto los grupos actualmente activos (`REJ`, `MFCJ Base San José Obrero`, `Kairós`, `ADC`) como los grupos históricos que se carguen a futuro en **Memorias de los Grupos**.

| Columna | Tipo | Oblig. | Visibilidad | Notas / Valores |
| :--- | :--- | :--- | :--- | :--- |
| `id` | string | Sí | Público | Ej. `GRP-REJ`, `GRP-MFCJ`, `GRP-KAIROS`, `GRP-ADC` |
| `comunidad_id` | string (FK) | Sí | Público | Referencia a `Comunidades.id` (o `HISTORICO` si aplica) |
| `slug` | string | Sí | Público | Ruta URL limpia (ej. `rej`, `mfcj-san-jose-obrero`, `kairos`, `adc`) |
| `nombre` | string | Sí | Público | Nombre completo del grupo |
| `sigla` | string | No | Público | Ej. `REJ`, `MFCJ`, `Kairós`, `ADC` |
| `estado_historia` | enum | Sí | Público | `activo` (*"Hoy continúan la historia"*) \| `historico` (*"Pero todo tiene su comienzo"*) |
| `orbita_rji` | boolean | Sí | Público | `TRUE` si participa/orbita en la Red Juvenil Ignaciana Paraguay |
| `anio_inicio` | number | No | Público | Año de fundación (clave para archivo en Memorias) |
| `anio_fin` | number | No | Público | Año de cierre (solo para `estado_historia = historico`) |
| `descripcion_corta` | string | Sí | Público | Resumen para tarjetas y Memorias |
| `historia` | string | No | Público | Relato completo para página de detalle / archivo |
| `actividades` | string | No | Público | Actividades principales |
| `punto_encuentro` | string | No | Público | Lugar de reunión |
| `dia_horario` | string | No | Público | Día y hora de encuentro |
| `logo_url` | string | No | Público | Ruta local en Astro (`/logos/...`) o URL pública |
| `instagram` | string | No | Público | Red social del grupo |
| `link_grupo_wa` | string | No | Público/Opc. | Link de invitación si se decide mostrar |
| `orden` | number | Sí | Público | Orden de visualización |
| `activo` | boolean | Sí | Público | `TRUE` / `FALSE` |

### Tabla 3: `Censo_PJP`

Registra cada respuesta del **Censo de Grupos Juveniles**.

| Columna | Tipo | Oblig. | Visibilidad | Notas / Valores |
| :--- | :--- | :--- | :--- | :--- |
| `id` | string | Sí | Interno | Autogenerado por script (`CEN-YYYYMMDD-XXXX`) |
| `fecha_registro` | datetime | Sí | Interno | Timestamp del servidor (`new Date()`) |
| `nombre_completo` | string | Sí | Interno | Nombre y apellido del joven |
| `fecha_nacimiento` | date | Sí | Interno | Formato `YYYY-MM-DD` |
| `edad` | number | Sí | Interno | Calculada automáticamente al guardar |
| `whatsapp` | string | No (Opcional) | Interno | Número normalizado opcional para contacto; si se ingresa, se usa en control de duplicados |
| `comunidad_id` | string (FK) | Sí | Interno | `Comunidades.id` |
| `comunidad_nombre` | string | Sí | Interno | Snapshot legible del nombre de la comunidad |
| `grupo_id` | string (FK) | Sí | Interno | `Grupos.id` o `SIN_GRUPO` / `EN_PROYECTO` |
| `grupo_nombre` | string | Sí | Interno | Nombre del grupo o *"Comunidad en proyecto / Sin grupo"* |
| `antiguedad` | enum | Sí | Interno | `Recién me sumo`, `Menos de 6 meses`, `6 meses a 1 año`, `1 a 3 años`, `Más de 3 años` |
| `areas_interes` | csv | No | Interno | Selección múltiple: `Música`, `Juegos`, `Formación`, `Comunicación`, `Informática` |
| `estado` | enum | Sí | Interno | `nuevo` \| `verificado` \| `contactado` (default: `nuevo`) |
| `notas_coord` | string | No | Interno | Observaciones internas del equipo de coordinación |

### Tabla 4: `Memorias_Sugerencias`

Registra los avisos enviados desde el cierre de **Memorias de los Grupos** (*"¿Falta algún grupo por contar?"*).

| Columna | Tipo | Oblig. | Visibilidad | Notas / Valores |
| :--- | :--- | :--- | :--- | :--- |
| `id` | string | Sí | Interno | Autogenerado (`MEM-YYYYMMDD-XXXX`) |
| `fecha_registro` | datetime | Sí | Interno | Timestamp del servidor |
| `nombre_grupo` | string | Sí | Interno | Nombre del grupo que falta contar |
| `comunidad_referencia` | string | No | Interno | Comunidad a la que perteneció o pertenece |
| `epoca_aprox` | string | No | Interno | Años o década aproximada |
| `relato_notas` | string | Sí | Interno | Qué recuerda o quiénes lo integraban |
| `enviado_por` | string | No | Interno | Nombre de quien envía el aviso |
| `contacto_whatsapp` | string | No | Interno | Número opcional por si el equipo quiere ampliar la historia |
| `estado_revision` | enum | Sí | Interno | `pendiente` \| `investigando` \| `publicado` \| `descartado` |

### Tabla 5: `Config`

Estructura clave-valor (`clave | valor | tipo | descripcion | publico`) para administrar parámetros sin tocar código.

| `clave` | Ejemplo de `valor` | `publico` | Propósito |
| :--- | :--- | :--- | :--- |
| `censo_activo` | `TRUE` | `TRUE` | Habilita o pausa el formulario del Censo |
| `censo_mensaje_cierre` | `El censo está cerrado temporalmente.` | `TRUE` | Mensaje si `censo_activo = FALSE` |
| `areas_interes` | `Música,Juegos,Formación,Comunicación,Informática` | `TRUE` | Opciones del Censo |
| `opciones_antiguedad` | `Recién me sumo,Menos de 6 meses,6 meses a 1 año,1 a 3 años,Más de 3 años` | `TRUE` | Opciones del Censo |
| `memorias_sugerencias_activo` | `TRUE` | `TRUE` | Habilita el registro abierto en Memorias |
| `pjp_instagram` | `@pjpsanjoseobrero` | `TRUE` | Red oficial |
| `pjp_whatsapp_general` | `...` | `TRUE` | Contacto general de la PJP |

## 5. Contrato de API (`Code.gs`)

* **`GET ?action=bootstrap`:** Devuelve `{ ok: true, config, comunidades, grupos }` filtrando **únicamente** registros con `activo = TRUE` y **únicamente** columnas con visibilidad `Público` (ningún teléfono personal ni nota interna sale en la API).
* **`POST` (`{ action: "censo", ... }`):** Valida campos obligatorios (`nombre_completo`, `fecha_nacimiento`, `comunidad_id`, `grupo_id`, `antiguedad`). Si viene `whatsapp`, lo normaliza y verifica duplicados por `whatsapp`; si no viene, verifica duplicados por `nombre_completo` normalizado + `fecha_nacimiento`. Calcula `edad` y guarda en `Censo_PJP`.
* **`POST` (`{ action: "memoria_sugerencia", ... }`):** Valida `nombre_grupo` y `relato_notas`, y agrega la fila en `Memorias_Sugerencias` con `estado_revision = "pendiente"`.

## 6. Próximo paso de desarrollo

Con los esquemas y el contrato de API cerrados, el orden recomendado es:

1. **Backend en Google Apps Script (`Schema.gs` + `Code.gs`):** Crear la función `setupSchema()` con las 5 pestañas, encabezados, validaciones y el *seed* inicial (5 comunidades y 4 grupos actuales), más `doGet` y `doPost`.
2. **Frontend en Astro + Tailwind CSS:** Inicializar el proyecto, configurar el sistema de diseño y conectar las vistas de Landing, Comunidades, Censo y Memorias contra la API de Apps Script.