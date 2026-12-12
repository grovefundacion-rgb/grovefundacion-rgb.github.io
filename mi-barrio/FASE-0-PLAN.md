# Mi Barrio (Fundación Palmar): Fase 0, investigación, arquitectura y plan

*Fecha: 12 de diciembre de 2026 · Estado: borrador para aprobación*

Este documento resume lo que encontré en la Fase 0, las decisiones que propongo y lo que necesito que apruebes antes de empezar la Fase 1. Lo marcado con ⚠️ **no lo pude verificar de primera mano** y está pendiente de comprobar.

---

## 1. Qué hay en esta carpeta

Este repositorio (`grovefundacion-rgb.github.io`) es el **sitio web público** de Palmar Colombia, publicado con GitHub Pages: páginas HTML (`index.html`, `app.html`, `colombia-avanza.html`, `evento-govtech-summit.html`), PDFs institucionales, videos de entrevistas e imágenes.

- **No hay código de la app Platika.** `app.html` es solo la página que la presenta.
- **Qué se puede reutilizar:** la identidad visual (colores, logo, tipografía, tono de los textos) y, más adelante, una página de la app *Mi Barrio* en este mismo sitio, donde también podemos publicar la política de privacidad y los términos (las tiendas exigen una URL pública para eso).
- **Recomendación:** que el código de la app viva en un **repositorio privado nuevo** (por ejemplo `mi-barrio`), no aquí. Motivo: todo lo que se sube a este repositorio queda publicado en la web, y mezclar el sitio con la app complica ambas cosas. *(Decisión 1, sección 9.)*

---

## 2. Límite de esta investigación (importante)

El entorno donde trabajo tiene la red restringida y **no pude abrir directamente** los sitios oficiales (datos.gov.co, datosabiertos.bogota.gov.co, bogota.gov.co, acueducto.com.co, enel.com.co, idu.gov.co). Lo que sigue sale de **búsquedas web**: confirma que las fuentes existen y cómo se ven, pero **no pude leer** sus `robots.txt`, sus términos de uso ni los nombres exactos de los campos de las API.

**Antes de escribir cualquier lector automático** (Fase 1) haré esa verificación de primera mano y te explicaré lo que digan los `robots.txt` y los términos. Para eso hay que permitir esos dominios en la configuración de red del entorno (te lo pido aparte).

---

## 3. Fuentes de datos: qué existe y cómo se obtiene

### 3.1 Obras públicas del IDU

| Fuente | Qué tiene | Formato | Confianza |
|---|---|---|---|
| **Datos Abiertos Bogotá, organización IDU** ([datosabiertos.bogota.gov.co/organization/idu](https://datosabiertos.bogota.gov.co/organization/idu)) | 11 conjuntos de datos de **infraestructura**: ciclorrutas, puentes, andenes, separadores, malla vial | Esri REST, GeoJSON, SHP, GPKG, KMZ | Media (visto en buscador) |
| **Mapa "Seguimiento a las obras"** en bogota.gov.co (*Así vamos*) | Estado, avance, inversión, alcance y contratista de cada obra | Mapa web (probablemente ArcGIS) | Media |
| **Visor de proyectos del IDU** ([webidu.idu.gov.co/visor_proyectos](https://webidu.idu.gov.co/visor_proyectos/)) y **Geoportal IDU** ([geoportal-idu.hub.arcgis.com](https://geoportal-idu.hub.arcgis.com)) | Obras por localidad, avance programado vs. ejecutado, estado del contrato, fotos. Los informes del IDU citan como fuente su sistema interno **SIGIDU** | Mapa ArcGIS | Media ⚠️ |

**Conclusión honesta:** encontré **datos abiertos descargables de la infraestructura**, pero **no confirmé un dataset abierto de "obras en ejecución" con avance, inversión y contratista**. Esos datos sí se ven en los mapas oficiales, que suelen funcionar sobre un servicio ArcGIS. Si ese servicio es público, se puede consultar de forma automática y legítima (es la misma información que el mapa muestra a cualquiera).

**Escala:** según una respuesta del IDU de abril de 2026, la entidad tiene unos **38 proyectos grandes** (20 de TransMilenio y 18 viales), más las obras de conservación de la malla vial. Son pocos registros: con una sincronización diaria basta.

**Plan:**
1. Revisar los mapas oficiales e identificar el servicio ArcGIS público (capa de proyectos/obras) y sus campos ⚠️.
2. Si existe: sincronizarlo **una vez al día** y guardar copia con la fecha de corte.
3. Si no existe o es inestable: presentar una **solicitud de información pública** al IDU (Ley 1712 de 2014, transparencia) pidiendo el dataset en formato abierto. Como abogado, esta parte la puedes llevar tú; yo te ayudo con el borrador.
4. En la app siempre se muestra **"Fuente: IDU · actualizado el [fecha]"**. Si la última sincronización falla, se ve **"No pudimos actualizar los datos del IDU desde [fecha]"**, nunca datos viejos presentados como actuales.

### 3.2 Contratos públicos: SECOP II

- **Conjunto de datos:** *SECOP II: Contratos Electrónicos*, en datos.gov.co, identificador **`jbjy-vk9h`** (confirmado en materiales de Colombia Compra Eficiente).
- **Acceso:** API pública (Socrata/SODA) sin clave obligatoria. Un *token* gratuito de aplicación sube el límite de consultas.
- **Campos que esperamos** (⚠️ por confirmar contra la API): entidad, proveedor adjudicado, valor, fechas de inicio y fin, estado, objeto del contrato, enlace al proceso.
- **Limitación:** SECOP **no tiene ubicación** (no hay coordenadas). Por eso lo usamos como **complemento**: el visor del IDU muestra el número de contrato de cada obra y con ese número traemos de SECOP el contratista, el valor y las fechas oficiales.
- **Licencia:** los datos abiertos del Estado colombiano suelen publicarse con licencia Creative Commons de atribución (CC BY 4.0). ⚠️ Hay que confirmar la licencia de cada dataset. En la práctica, la app siempre cita la fuente.

### 3.3 Cortes de agua: EAAB (Acueducto de Bogotá)

- **Fuente oficial:** página *Programación de cortes* de la EAAB ([acueducto.com.co/.../programacion_cortes](https://www.acueducto.com.co/wps/portal/EAB2/Home/atencion-al-usuario/programacion_cortes)). Según el buscador, lista por **localidad, barrio, tramo de calles, hora de inicio, duración y motivo** (por ejemplo, "mantenimiento correctivo").
- **Fuente secundaria:** bogota.gov.co publica cada semana notas y PDF con la programación de la EAAB (por ejemplo, la de "cortes de agua del 23 al 27 de octubre").
- **Riesgos:**
  - El buscador mostraba la página de la EAAB con fechas de hace varias semanas: puede que no se actualice siempre a tiempo. ⚠️ Hay que observarla unos días.
  - El portal de la EAAB está hecho con *WebSphere Portal*, que suele cambiar de estructura y de URL. El lector necesita **validaciones estrictas y alertas**.
  - ⚠️ No pude leer su `robots.txt` ni sus términos.
- **Ruta recomendada en paralelo:** enviar a la EAAB un **derecho de petición** pidiendo la programación en formato abierto (CSV/JSON) o permiso expreso para leerla automáticamente. Esto nos protege legalmente y, si dicen que sí, nos da datos más fiables. (La arquitectura ya queda lista para conectar esa fuente directa.)

### 3.4 Cortes de luz: Enel Colombia (para la Fase 2)

- **Fuente oficial:** página *Mantenimientos programados* de Enel (enel.com.co/es/personas/mantenimientos-programados.html, según un comunicado de 2021; ⚠️ confirmar que sigue activa). Se consulta por dirección, así que es probable que funcione con una API interna. No sabemos si podemos usarla.
- **Fuente secundaria muy útil:** bogota.gov.co publica **casi a diario** una nota "Barrios de Bogotá con cortes de luz el [fecha]", con información de Enel. Las zonas vienen escritas así: *"Bosa, de 8:00 a. m. a 5:00 p. m., entre carrera 9 y 11, calle 82 y 84, barrio El Retiro"*.
- **Igual que con la EAAB:** derecho de petición a Enel pidiendo datos abiertos o autorización.

### 3.5 Cómo convertir "de la carrera 0 a la 15 entre calle 105 sur y 109 sur" en una zona del mapa

Buena noticia: Bogotá tiene **nomenclatura en cuadrícula**. Las calles van de oriente a occidente y su número crece hacia el norte (con "sur" hacia el sur). Las carreras van de norte a sur y su número crece hacia el occidente (con "este" hacia el oriente). Propongo:

1. **Analizador determinista** (reglas, sin IA): extrae "carrera A a B" y "calle C a D" (con sur, este, bis o letras) y el barrio y la localidad.
2. **Cruces de vías:** se ubican las cuatro esquinas buscando los cruces en la **malla vial oficial** (dataset abierto del IDU o IDECA, guardado en nuestra base de datos). Con eso se arma un polígono **sin depender de un servicio externo de pago**.
3. **Control de calidad:** se verifica que el polígono caiga dentro de la localidad o barrio mencionado y que su tamaño sea razonable.
4. **IA solo como respaldo:** si las reglas no entienden el texto, un modelo de IA lo convierte a la misma estructura y **se aplica la misma validación**. Lo que no pase queda marcado **"Zona por verificar"**: se muestra solo el barrio, sin dibujar un polígono, y el moderador lo revisa en el panel.

---

## 4. Mapas y geocodificación: opciones y límites

| Necesidad | Propuesta | Costo | Límites |
|---|---|---|---|
| **Mapa en la app** | `react-native-maps` (Google Maps en Android, Apple Maps en iOS) | Gratis: el SDK móvil de mapas de Google no cobra por carga de mapa | Funciona en **Expo Go**. Consume datos al mover el mapa; lo mitigamos con zoom inicial al barrio y pocos marcadores |
| **Dirección exacta del reporte** (geocodificación inversa) | Primero la del propio teléfono (`expo-location`, gratis, sin clave) y, como mejora, el **geocodificador oficial de IDECA/Catastro Bogotá**, que conoce la nomenclatura bogotana | Gratis (IDECA pide clave de API) | ⚠️ IDECA migró su plataforma en 2025: hay que confirmar documentación y condiciones de uso ([mapas.bogota.gov.co/api](https://mapas.bogota.gov.co)) |
| **Zonas de cortes** | Malla vial oficial en nuestra base (sección 3.5) | Gratis | Hay que actualizar la malla vial de vez en cuando |
| **Respaldo** | Nominatim (OpenStreetMap) | Gratis | Máximo 1 consulta por segundo y prohibido el uso intensivo; mal con direcciones colombianas. Solo como respaldo ocasional |
| **Alternativa de pago** (si algún día hace falta) | Google Geocoding o Mapbox | Plan gratuito mensual y luego pago por uso | Google restringe guardar resultados y mostrarlos sobre mapas que no sean de Google |

Para otras ciudades (Fase 3) la malla vial y el geocodificador se cambian por ciudad. La base de datos ya tendrá la columna `ciudad` desde el día 1.

---

## 5. Tecnología propuesta

Confirmo tu propuesta, con algunos matices:

- **App móvil: React Native + Expo (TypeScript).** ✅
  - ⚠️ **Matiz importante:** Expo Go sirve para probar casi todo (mapa, cámara, ubicación, reporte, modo sin señal), pero **las notificaciones push en Android y la verificación de integridad (Play Integrity / App Attest) no funcionan en Expo Go**. Para eso hace falta una *development build*: una versión propia de prueba que se instala en el celular. Se genera gratis con EAS (el servicio de Expo) y te explico cómo instalarla.
- **Backend: Supabase.** ✅ Postgres + PostGIS (mapa), Storage (fotos y videos), Edge Functions (lógica del servidor), `pg_cron` (procesos programados) y reglas de seguridad por fila (RLS).
  - **Región:** São Paulo (la más cercana). ⚠️ Eso implica una **transferencia internacional de datos** según la Ley 1581: hay que revisar si Brasil figura en la lista de países con nivel adecuado de protección de la SIC o qué garantías aplicar. Es tarea tuya como abogado; te dejo la pregunta en el borrador de la política.
  - **Plan:** el gratuito alcanza para desarrollar, pero **pausa el proyecto tras una semana sin uso** y tiene 1 GB de almacenamiento (los videos lo llenan pronto). Para el lanzamiento público hará falta el plan Pro (unos 25 USD/mes).
- **Notificaciones:** servicio de push de Expo (gratis), con un token anónimo del dispositivo.
- **Panel web:** aplicación React sencilla (Vite) con inicio de sesión de Supabase, que ya incluye **verificación en dos pasos (TOTP)**. Se publica gratis en Cloudflare Pages, Netlify o Vercel. La seguridad no depende del panel sino de las reglas de la base de datos.
- **Difuminado de caras y placas (Fase 2):** las funciones de Supabase no sirven para procesar video. Propongo un pequeño servicio aparte con un modelo de detección de caras y placas de código abierto. En la Fase 1, **ningún reporte se publica sin moderación humana**, y el moderador difumina a mano si hace falta. Además, los videos se limitan a ~20 segundos.
- **Pruebas:** Jest + React Native Testing Library (app), pruebas de base de datos para las reglas de privacidad (RLS) y pruebas del lector de fuentes con páginas guardadas de ejemplo.

### Estructura del repositorio (monorepo)

```
mi-barrio/
├─ apps/
│  ├─ mobile/        App Expo (Android + iOS)
│  └─ panel/         Panel web del equipo
├─ supabase/
│  ├─ migrations/    Tablas, PostGIS, reglas RLS
│  └─ functions/     Recibir reportes, lectores de fuentes, alertas, push
├─ packages/
│  └─ shared/        Tipos de reporte, estados, analizador de direcciones
├─ docs/legal/       Borradores de política de privacidad y términos
└─ README.md         En español
```

---

## 6. Arquitectura

```
 ┌──────────── App móvil (Expo) ────────────┐        ┌──── Panel web (equipo) ───┐
 │ Mi barrio · Mapa · Reportar · Seguimiento │        │ Moderar · Estados ·       │
 │ Cola sin señal · Barrios seguidos (local) │        │ Informes PDF/CSV · 2FA    │
 └──────┬───────────────────────┬────────────┘        └────────────┬──────────────┘
        │ lectura pública        │ envío de reporte                 │ sesión del equipo
        ▼                        ▼                                  ▼
 ┌──────────────────────────── Supabase ───────────────────────────────────────────┐
 │ Vistas públicas (solo datos publicados)   Edge Function "recibir-reporte"       │
 │  · alertas · obras · reportes_publicos     · valida, limita, verifica integridad│
 │                                            · NO guarda IP ni ID del dispositivo │
 │ Tablas                                                                          │
 │  · reportes (sin datos personales)   · datos_contacto (separada, cifrada,       │
 │  · medios (original privado /          acceso solo con permiso especial,        │
 │    versión difuminada pública)         cada lectura queda registrada)           │
 │  · alertas_servicio · obras · fuentes_estado · suscripciones_push               │
 │                                                                                 │
 │ Procesos programados (pg_cron)                                                  │
 │  · 6:00 y 16:00 leer EAAB (y Enel en Fase 2) → validar → zona → publicar/avisar │
 │  · 1 vez al día sincronizar IDU + SECOP                                         │
 │  · cada 10 min agrupar reportes de cortes → alerta comunitaria                  │
 │  · enviar push a quienes siguen el barrio afectado                              │
 └──────────────────────────────────┬──────────────────────────────────────────────┘
                                    ▼
             Fuentes: EAAB · Enel · bogota.gov.co · IDU (ArcGIS) · SECOP (datos.gov.co)
             Si una fuente falla o cambia: NO se publica, se marca "sin actualizar"
             y se envía un correo al equipo.
```

### Decisiones clave de privacidad (Ley 1581 de 2012)

1. **Sin cuentas.** La app genera un **código de seguimiento** aleatorio y difícil de adivinar (por ejemplo `MB-7K4P-Q9XZ`). Quien lo tiene consulta el estado del reporte. No se vincula a ninguna persona.
2. **Reporte anónimo:** se guardan solo tipo, ubicación, dirección, descripción, medios y fecha. La base de datos **no guarda IP ni identificador del dispositivo**. Las fotos se reprocesan en el teléfono antes de enviarse: eso **elimina los metadatos EXIF** (modelo del celular, GPS, hora) y las comprime.
3. **Reporte con datos:** nombre y contacto van a una **tabla separada y cifrada**, con la autorización de tratamiento y su fecha (prueba de la autorización, exigida por la ley). Solo los ve quien tenga el rol "datos personales", y **cada consulta queda registrada**.
4. **Push separado de los reportes:** el token de notificaciones vive en otra tabla y **nunca viaja en el envío de un reporte**. Ni el sistema ni el equipo pueden cruzarlos.
5. **Tensión que debes conocer, y cómo la resuelvo:**
   - **Límites de envío vs. anonimato:** para frenar abusos hay que contar envíos por dispositivo. Propongo un **contador temporal** que guarda solo un *hash* (huella irreversible) que cambia cada día, se borra a las 24 horas y **no se guarda junto al reporte**.
   - **Registros del proveedor:** la infraestructura de Supabase y su red guardan **registros técnicos con IP por unos días** (para seguridad y operación). Nuestra base de datos no la guarda, pero **la política de privacidad debe decirlo con honestidad**. No podemos prometer "cero IP en ningún lugar".
6. **Lo público nunca incluye datos personales:** el mapa lee **vistas** que solo exponen reportes publicados y la versión difuminada de los medios. Los originales quedan en almacenamiento privado.

### Alerta comunitaria (cortes no programados)

Parámetros configurables en una tabla (el equipo los cambia sin tocar código): **mínimo 3 reportes**, **radio 300 m**, **ventana 2 horas**, mismo tipo de corte. La alerta se marca **"Reportada por vecinos, no confirmada"** y se cierra sola si no llegan más reportes en 6 horas (también configurable).

---

## 7. Plan de trabajo

### Fase 1: primera versión (estimado: 4 a 6 semanas de trabajo conjunto)
1. Repositorio, proyecto Supabase, esquema de base de datos, reglas RLS y **pruebas de privacidad**.
2. App: pantalla "Mi barrio" (ubicación o barrio elegido a mano), mapa, lista de alertas, obras y reportes.
3. **Flujo de reporte completo:** tipo → ubicación con pin ajustable y dirección → foto o video (cámara o galería, comprimido y sin EXIF) → descripción (mínimo 20 caracteres) → anónimo o con datos con autorización → código de seguimiento. **Cola sin señal.**
4. Consulta de estado por código.
5. Lector de cortes de agua de la EAAB con validación, zonas en el mapa, "por verificar" y alertas de error al equipo (**solo después de revisar robots.txt y términos contigo**).
6. Obras del IDU (y datos de SECOP si el cruce por número de contrato funciona).
7. Seguir barrios y recibir notificaciones push (con development build).
8. Moderación básica: panel mínimo para aprobar o descartar con motivo, ver el original y difuminar a mano.
9. Antiabuso básico: límites por dispositivo y detección de duplicados. Integridad de la app en la *development build*.
10. Borradores de **política de privacidad** y **términos de uso** para tu revisión. README en español.

### Fase 2
Cortes de luz de Enel, alertas comunitarias, difuminado automático de caras y placas, "esto también lo veo" e "inapropiado", panel completo (agrupar, informes PDF/CSV, estadísticas, registro de accesos).

### Fase 3
Otras ciudades, conexión directa con entidades y mejoras según el uso real.

---

## 8. Lo que tienes que hacer por fuera del código

| Tarea | Por qué | Cuándo |
|---|---|---|
| **Cuenta de Google Play Console** (25 USD, pago único) | Publicar en Android. **Clave:** las cuentas *personales* nuevas deben hacer una **prueba cerrada con al menos 12 testers durante 14 días** antes de publicar. Las cuentas de **organización** están exentas, pero piden un **número D-U-N-S** de la fundación (gratis, tarda unos días). ⚠️ Confirmar requisitos vigentes | Ya: el D-U-N-S tarda |
| **Apple Developer Program** (99 USD/año) | Publicar en iOS. **Apple exonera la tarifa a organizaciones sin ánimo de lucro** reconocidas; también pide D-U-N-S | Ya |
| **Cuenta Expo/EAS** (gratis) | Compilar la app y la development build | Inicio de Fase 1 |
| **Cuenta Supabase** (gratis al inicio) | Backend | Inicio de Fase 1 |
| **Derechos de petición a EAAB, Enel e IDU** | Pedir datos abiertos o autorización de lectura automática (Ley 1712 de 2014 y Ley 1755 de 2015) | Ya; te ayudo con los borradores |
| **Revisar los textos legales** | Política de tratamiento de datos, aviso de privacidad, autorización, términos; transferencia internacional (región de Supabase); registro en el RNBD de la SIC (⚠️ revisar si aplica a la fundación por su tamaño) | Fase 1 |
| **Correo del equipo** para alertas técnicas y contacto de privacidad | La ley exige un canal para consultas y reclamos (habeas data) | Fase 1 |

---

## 9. Decisiones que necesito que apruebes

1. **Dónde vive el código:** repositorio privado nuevo `mi-barrio` (recomendado) o una carpeta dentro de este sitio web.
2. **Tecnología:** Expo + Supabase (región São Paulo) + `react-native-maps` + panel en React/Vite. ¿Apruebas o quieres cambiar algo?
3. **Permitir la red** para verificar de primera mano las fuentes (EAAB, Enel, bogota.gov.co, IDU, datos abiertos, IDECA).
4. **Derechos de petición:** ¿preparo los borradores para EAAB, Enel e IDU?

---

### Fuentes consultadas
- [Datos Abiertos Bogotá: organización IDU](https://datosabiertos.bogota.gov.co/organization/idu)
- [bogota.gov.co: consultar el estado de las obras del IDU](https://bogota.gov.co/mi-ciudad/movilidad/desde-portal-bogota-se-puede-consultar-el-estado-de-obras-del-idu)
- [bogota.gov.co: cómo consultar las obras de tu barrio](https://bogota.gov.co/mi-ciudad/movilidad/movilidad-como-consultar-las-obras-que-se-estan-ejecutando-en-bogota)
- [IDU: informe observatorio ciudadano Chapinero (enlaza el visor y el geoportal)](https://www.idu.gov.co/Archivos_Portal/2026/transparencia/presupuesto/plan-de-adquisiones/informes-localidades/2.%20Chapinero_Informe-observatorio-ciudadano_.pdf)
- [IDU: informe observatorio ciudadano Teusaquillo (avance programado y ejecutado)](https://www.idu.gov.co/Archivos_Portal/2026/transparencia/presupuesto/plan-de-adquisiones/informes-localidades/13.%20Teusaquillo_Informe-observatorio-ciudadano.pdf)
- [IDU: respuesta a petición, abril de 2026 (número de proyectos)](https://www.idu.gov.co/Archivos_Portal/2026/servicio-a-la-ciudadania/consulte-sus-requerimientos/04-abril/29-04-26/202614500579641.pdf)
- [Colombia Compra Eficiente: datos abiertos SECOP II](https://www.colombiacompra.gov.co/archivos/app-datos-abiertos/secop-ii)
- [Colombia Compra Eficiente: manual de datos abiertos](https://colombiacompra.gov.co/wp-content/uploads/2024/09/manual_de_datos_abiertos_actualizado.pdf)
- [EAAB: programación de cortes](https://www.acueducto.com.co/wps/portal/EAB2/Home/atencion-al-usuario/programacion_cortes)
- [bogota.gov.co: cortes de agua del 23 al 27 de octubre](https://bogota.gov.co/mi-ciudad/habitat/cortes-de-agua-programados-del-23-al-27-de-octubre-en-bogota)
- [Red+: cortes de agua del 14 al 17 de diciembre de 2026](https://redmas.com.co/colombia/novenas-de-aguinaldos-sin-agua-en-bogota-acueducto-avisa-suspension-programada-hasta-por-26-horas-para-decenas-de-barrios-20261211-0013.html)
- [Enel: comunicado sobre la consulta de trabajos programados (2021)](https://www.enel.com.co/content/dam/enel-co/español/7-prensa/2021/octubre/enel-codensa-promueve-herramienta-de-consulta-de-los-trabajos-programados-en-la-red-de-energia.pdf)
- [bogota.gov.co: cortes de luz del 16 de noviembre de 2026](https://bogota.gov.co/mi-ciudad/habitat/2026-11/barrios-de-bogota-con-cortes-de-luz-lunes-festivo-16-de-noviembre-2026)
- [bogota.gov.co: cortes de luz del 8 de septiembre de 2026](https://bogota.gov.co/mi-ciudad/habitat/barrios-de-bogota-con-cortes-de-luz-el-martes-8-de-septiembre-de-2026)
- [Catastro Bogotá: presentación con el servicio de geocodificación (2022)](https://www.catastrobogota.gov.co/sites/default/files/20221028Presentacion03%2Bpublicar.pdf)
- [bogota.gov.co: actualización de la plataforma de IDECA](https://bogota.gov.co/en/node/256899)
- [UPRA: licencia de datos abiertos (ejemplo de CC BY 4.0)](https://upra.gov.co/sites/default/files/2026-08/LicenciaDatosAbiertos_UPRA.pdf)
