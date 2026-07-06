# Paso 10: Verificación Real/Sandbox de API Externa

**Fecha**: 2026-07-06
**Cambio**: product-scout

## Google Trends — ✅ Verificado contra la API real

Google Trends no requiere credenciales (`docs/development_guide.md`). Se ejecutó `googleTrends.interestOverTime({ keyword: 'correa para perro', geo: 'ES' })` directamente contra el servicio real (fuera de los mocks de Jest).

Resultado: respuesta real recibida y parseada correctamente. Forma confirmada: `{"default":{"timelineData":[{"time":..., "formattedTime":..., "value":[...], "hasData":[...], ...}]}}` — coincide con la forma asumida en `backend/src/integrations/googleTrends/index.ts` y en su test. El cliente de `googleTrends` queda verificado end-to-end contra el servicio real, no solo con mocks.

## Meta Ad Library API — ⛔ Bloqueado

Requiere `META_AD_LIBRARY_API_TOKEN` (token de acceso de Meta/Facebook Graph API). No hay credencial disponible en este entorno. El cliente (`backend/src/integrations/metaAdLibrary/`) está implementado y cubierto por tests unitarios con mocks (éxito, vacío, rate-limit, auth), pero **la forma real de la respuesta de `graph.facebook.com/v19.0/ads_archive` no se ha verificado contra el servicio real**.

## TikTok Creative Center — ⛔ Bloqueado

Requiere `TIKTOK_CREATIVE_CENTER_API_KEY`. No hay credencial disponible. Además, a diferencia de Meta, TikTok Creative Center no tiene una API pública oficial y documentada — el endpoint implementado (`ads.tiktok.com/creative_radar_api/v1/popular_trend/list`) es la mejor aproximación pública disponible, **no una API garantizada**. Este es el cliente de mayor riesgo de los cuatro (ver `design.md`, riesgos).

## BigBuy API — ⛔ Bloqueado

Requiere `BIGBUY_API_KEY`. No hay credencial disponible. El cliente (`backend/src/integrations/bigbuy/`) está implementado y testeado con mocks, pero **la forma real de `api.bigbuy.eu/rest/catalog/products.json` no se ha verificado**.

## Resultado

Parcial: 1 de 4 clientes (`googleTrends`) verificado end-to-end contra el servicio real. Los otros 3 (`metaAdLibrary`, `tiktokCreativeCenter`, `bigbuy`) tienen implementación completa y cobertura de tests unitarios con mocks, pero requieren que el usuario proporcione credenciales reales (`META_AD_LIBRARY_API_TOKEN`, `TIKTOK_CREATIVE_CENTER_API_KEY`, `BIGBUY_API_KEY`) antes de poder completarse. Sin esas credenciales, este paso no puede darse por completo — se documenta el bloqueo en vez de simular una verificación que no ocurrió (`docs/base-standards.md` §1, Solo Datos Reales).
