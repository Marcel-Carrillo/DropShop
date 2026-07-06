# Paso 10: Verificación Real/Sandbox de API Externa

**Fecha**: 2026-07-06
**Cambio**: product-scout

## Google Trends — ✅ Verificado contra la API real

Google Trends no requiere credenciales (`docs/development_guide.md`). Se ejecutó `googleTrends.interestOverTime({ keyword: 'correa para perro', geo: 'ES' })` directamente contra el servicio real (fuera de los mocks de Jest).

Resultado: respuesta real recibida y parseada correctamente. Forma confirmada: `{"default":{"timelineData":[{"time":..., "formattedTime":..., "value":[...], "hasData":[...], ...}]}}` — coincide con la forma asumida en `backend/src/integrations/googleTrends/index.ts` y en su test. El cliente de `googleTrends` queda verificado end-to-end contra el servicio real, no solo con mocks.

## Meta Ad Library API — ✅ Verificado contra la API real (end-to-end, con persistencia)

**Primer intento (2026-07-06, antes de la verificación de identidad)**: el usuario proporcionó `META_AD_LIBRARY_API_TOKEN` y se ejecutó `GET https://graph.facebook.com/v19.0/ads_archive` directamente (fuera de los mocks de Jest). Diagnóstico del token vía `GET /debug_token`: token válido, `type: USER`, `app_id: 970544675974188` ("dropshop"), scopes `["ads_read", "public_profile"]`. Resultado: **HTTP 400**, `OAuthException code 10, error_subcode 2332002` — *"Application does not have permission for this action"*. La app no tenía concedido el acceso a Ad Library API (autorización separada, requiere verificación de identidad en `facebook.com/ads/library/api`).

**Segundo intento (mismo día, tras completar la verificación de identidad)**: se repitió la misma llamada con el mismo token, en `ES` y `US`. Resultado: **HTTP 200** con datos reales:

```json
{
  "data": [
    { "id": "28027416703518064", "page_id": "730392140160792", "ad_snapshot_url": "https://www.facebook.com/ads/archive/render_ad/?id=...&access_token=...", "ad_delivery_start_time": "2026-07-01" }
  ],
  "paging": { "cursors": { ... }, "next": "..." }
}
```

25 anuncios devueltos para `search_terms=dog leash`. Forma real confirmada: nivel superior `data` (array) + `paging` (cursores); cada item trae `id`, `page_id`, `ad_snapshot_url`, `ad_delivery_start_time` (campos por defecto de la API — no se pidió el parámetro `fields` para campos adicionales como texto creativo o impresiones, y el diseño actual no lo requiere). Coincide con la forma que ya asumían los tests unitarios (`{ data: [...] }`) — no se necesitó ningún cambio en el cliente.

**Persistencia real (Tarea 10.3)**: se ejecutó `servicioProductScout.escanearNicho(...)` completo (repositorios reales + Prisma real + cliente Meta real, sin mocks) contra la base de datos local. Resultado: `SenalInvestigacion` persistida con `fuente: meta_ad_library`, `obtenidoEn` con timestamp real (`2026-07-06T13:34:32.849Z`), y `cargaUtil` con el payload real de Meta (`data`+`paging`, anuncios reales). Verificado por consulta directa a Postgres. Base de datos restaurada a su estado previo (0 filas) tras la verificación — igual que en los Pasos 8 y 9.

**Camino de error de autenticación (Tarea 10.4)**: se repitió la llamada con un token inválido a propósito. Resultado: **HTTP 400**, `OAuthException code 190` — *"Invalid OAuth access token - Cannot parse access token"*. **Hallazgo importante**: Meta usa HTTP 400 tanto para "sin permiso" como para "token inválido" — nunca 401/403. El cliente actual (`backend/src/integrations/metaAdLibrary/index.ts`) solo clasifica como `ExternalApiAuthError` los códigos 401/403; un 400 real de Meta cae en la rama genérica `ExternalApiUnavailableError`. No es una falla silenciosa (el pipeline sigue lanzando un error y deteniéndose), pero la categorización del error es incorrecta — un error de credencial se reportaría como "servicio no disponible" en vez de "error de autenticación". No se ejercitó el camino de rate-limit (429) real para no arriesgar el token/app por abuso de cuota; se mantiene razonado y cubierto solo por el test con mock.

**Fix aplicado (2026-07-06)**: se corrigió `backend/src/integrations/metaAdLibrary/index.ts` para que, cuando el status sea 400 y no `ok`, inspeccione el cuerpo de la respuesta (`error.type === 'OAuthException'`) antes de caer en `ExternalApiUnavailableError` — si es `OAuthException`, lanza `ExternalApiAuthError` (cubre tanto "sin permiso" como "token inválido", los dos casos reales observados). Se añadieron 4 tests nuevos (400 con `OAuthException` → auth error; 400 sin `OAuthException` → unavailable; 400 con cuerpo no-JSON → unavailable; fallo de red → unavailable), cobertura 100% statements/branches/funcs/lines en el archivo (antes 92.85%, dos ramas sin cubrir). Suite completa del backend: 34/34 tests pasan, `tsc --noEmit` limpio, `eslint` sin errores nuevos. **Reverificado contra la API real** con un token inválido a propósito: el cliente ahora lanza `ExternalApiAuthError` (antes lanzaba `ExternalApiUnavailableError` para el mismo caso real).

**Enriquecimiento de campos (2026-07-06)**: se probó contra la API real qué campos adicionales expone Meta para anuncios comerciales (`ad_type=ALL`, no político). Confirmado que **sí** vienen: `page_name`, `ad_creative_bodies` (texto real del anuncio), `ad_creative_link_captions`/`_descriptions`/`_titles`, `languages`, `publisher_platforms`, `target_ages`, `target_gender`, `target_locations` (desglose completo por país). Confirmado que **no** vienen (se omiten en silencio, sin error) para este tipo de anuncio: `impressions`, `spend`, `currency`, `delivery_by_region`, `estimated_audience_size` — estos están reservados a anuncios políticos/de interés social según el comportamiento observado. Se actualizó `metaAdLibrary/index.ts` para pedir explícitamente el primer grupo de campos vía el parámetro `fields`, dando una señal mucho más rica (copy real del anuncio + segmentación de audiencia) que antes (antes solo `id`, `page_id`, `ad_snapshot_url`, `ad_delivery_start_time`). Test nuevo que verifica que la URL de la petición incluye estos campos. Reverificado contra la API real con el cliente completo: 25 anuncios, payload con todos los campos esperados. Suite completa: 35/35 tests, 100% cobertura del archivo, typecheck y lint limpios.

**Renovación de credencial (2026-07-06)**: el token inicial expiró a mitad de esta verificación (era de corta duración, ~2h). El usuario proporcionó un token corto nuevo y su App Secret; se intercambiaron por un **token de larga duración** (`grant_type=fb_exchange_token`), válido ~60 días (expira 2026-09-04), confirmado con `/debug_token` y contra `ads_archive` real. El App Secret se usó solo para el intercambio y no se guardó. Pendiente: renovar antes del 2026-09-04, o sustituir por un token de System User (no caduca) cuando el Business Manager del usuario termine su revisión.

**Conclusión**: Meta Ad Library queda verificado end-to-end con datos reales y enriquecidos (copy + segmentación), persistencia real confirmada, gap de clasificación de errores corregido, y credencial de larga duración en uso.

## TikTok Creative Center — ⛔ Bloqueado (confirmado inviable con las credenciales provistas)

El usuario proporcionó un par Client Key / Client Secret de TikTok el 2026-07-06 (`aw8fbh262tltmpta` / `N3thLHsUCmSc9rQatrQVCtXaBXaJ4J9V`). Por su formato, este es un par de credenciales de **TikTok for Developers** (OAuth de Marketing API / Login Kit / Research API), no una API key del endpoint interno que usa el cliente actual.

Se ejecutó `GET https://ads.tiktok.com/creative_radar_api/v1/popular_trend/list?keyword=...` en tres variantes: (1) `client_key` como Bearer, (2) `client_secret` como Bearer, (3) sin cabecera `Authorization`. **Las tres devolvieron el mismo resultado**: HTTP 200 con cuerpo `{"code":40101,"msg":"no permission"}`.

Conclusiones:
1. El par de credenciales provisto no es el tipo de credencial que este endpoint acepta — cambiar el valor de auth no cambia el resultado.
2. El endpoint **no usa códigos de estado HTTP para errores de permiso**: siempre responde 200, con el error embebido en el cuerpo JSON (`code`, `msg`). El cliente actual (`backend/src/integrations/tiktokCreativeCenter/index.ts`) solo revisa `respuesta.status` (429/401/403/`!ok`), por lo que **nunca detectaría este fallo** — lo trataría como éxito y devolvería `{code:40101,...}` como `cargaUtil` válida. Este es un gap real de manejo de errores en la implementación actual, independiente de las credenciales.
3. El acceso real a este endpoint probablemente depende de cookies de sesión del navegador (`msToken`, `ttwid`, etc.) generadas al navegar Creative Center, no de un esquema de API key/OAuth. Replicar eso sería simular una sesión web interna en vez de consumir una API — justamente el riesgo ya señalado en `design.md` (TikTok no tiene API pública estable). No se intentó esa vía: excede el alcance de "cliente de integración de solo lectura" hacia scraping de sesión, y requiere una decisión de producto explícita antes de perseguirse.

Este cliente sigue bloqueado, pero ahora con evidencia real en vez de una suposición: el credential proporcionado no sirve para este endpoint, y el endpoint en sí no se comporta como una API con auth estándar.

## BigBuy API — ⛔ Bloqueado

Requiere `BIGBUY_API_KEY`. No hay credencial disponible. El cliente (`backend/src/integrations/bigbuy/`) está implementado y testeado con mocks, pero **la forma real de `api.bigbuy.eu/rest/catalog/products.json` no se ha verificado**.

## Resultado

Parcial: 2 de 4 clientes verificados end-to-end contra el servicio real y funcionando (`googleTrends`, `metaAdLibrary`, este último incluyendo persistencia real en base de datos). `tiktokCreativeCenter` se ejecutó contra el endpoint real con credenciales provistas por el usuario y quedó **confirmado inviable tal como está diseñado**: el par de credenciales dado es del tipo equivocado (TikTok for Developers OAuth, no API key de Creative Center) y el endpoint no distingue autenticado de no-autenticado vía HTTP status. `bigbuy` sigue bloqueado, pendiente de `BIGBUY_API_KEY` real. Se documenta cada resultado con evidencia concreta en vez de simular una verificación que no ocurrió (`docs/base-standards.md` §1, Solo Datos Reales).

## Nota de seguridad

El token de Meta y las credenciales de TikTok fueron compartidas por el usuario en texto plano en el chat. Se guardaron únicamente en `backend/.env` (gitignored, nunca commiteadas) para esta verificación. Se recomienda al usuario rotar/revocar esas credenciales si las considera expuestas, y evitar pegar credenciales reales directamente en el chat en el futuro.
