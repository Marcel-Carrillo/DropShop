## Por Qué

Ninguno de los tres pipelines de DropShop existe todavía como código. Sin `product-scout`, no hay forma de generar un `CandidatoProducto` real: no hay señales de investigación, no hay coste de proveedor, no hay margen calculado. Como `content-generator` y `store-sync` dependen de tener un `CandidatoProducto` aprobado, `product-scout` es el primer pipeline que hay que construir — es la fuente de todo lo demás.

El fallo que este pipeline existe para evitar es el del agente "Atlas" del playbook original: al ser un prompt suelto sin acceso real a APIs, inventaba cifras de ventas. `product-scout` solo puede crear un `CandidatoProducto` respaldado por al menos una `SenalInvestigacion` real, obtenida y con timestamp, nunca por un dato fabricado.

## Qué Cambia

- Nuevo pipeline de backend `product-scout` que:
  - Obtiene señales de investigación reales desde Meta Ad Library API, TikTok Creative Center, y Google Trends.
  - Cruza cada señal con el catálogo de proveedor a través de un contrato genérico `ClienteProveedor` para encontrar un `ProductoProveedor` candidato (coste, IVA, stock). DropShop debe soportar 6 proveedores de catálogo (`bigbuy`, `spocket`, `innovagoods`, `alibaba_group`, `zentrada`, `dp`), pero **este cambio solo implementa el cliente de BigBuy**, el único con acceso confirmado; el resto quedan definidos en el contrato y en el esquema, pendientes de que se confirme su tipo de acceso (API/feed/panel manual).
  - Calcula el `margenNetoEstimado` usando la función compartida de margen neto (coste + IVA + comisión de pasarela + CPA estimado), nunca margen bruto.
  - Persiste `CandidatoProducto`, `SenalInvestigacion`, y `ProductoProveedor` con trazabilidad completa (fuente, timestamp, payload).
- Nuevos clientes de integración de solo lectura: `metaAdLibrary`, `tiktokCreativeCenter`, `googleTrends`, `bigbuy` (ver `docs/integrations-standards.md`). Los clientes de `spocket`, `innovagoods`, `alibaba_group`, `zentrada`, y `dp` quedan fuera de este cambio hasta confirmar su acceso.
- Nuevos endpoints de la API de admin (`docs/api-spec.yml`):
  - `GET /candidatos-producto` — listar candidatos.
  - `GET /candidatos-producto/{id}` — detalle con señales de investigación y desglose de margen.
  - `POST /candidatos-producto/{id}/aprobar` — validación manual de aprobación (`aprobadoEn`/`aprobadoPor`), requisito antes de que `store-sync` pueda publicar.
- Nuevos modelos de Prisma: `Nicho`, `CandidatoProducto`, `SenalInvestigacion`, `ProductoProveedor`.

## No-objetivos

- No incluye `content-generator` (Pixel/Voltio) ni la generación de copy/guiones de anuncio.
- No incluye `store-sync` ni la publicación en Shopify.
- No incluye `AdCampaign`/`AdCreative`/`AdSpendRecord` ni la gestión de campañas de anuncios (Meta Marketing API con capacidad de gasto queda fuera de este cambio).
- No incluye UI de dashboard — solo los endpoints de la API de admin. La vista de candidatos en React es un cambio posterior.
- No implementa los clientes de integración de Spocket, InnovaGoods, Alibaba Group, Zentrada, ni DP — su tipo de acceso todavía no está confirmado. Cada uno será un cambio de OpenSpec independiente una vez confirmado.
- No automatiza la aprobación: `POST /candidatos-producto/{id}/aprobar` requiere una llamada explícita hecha por una persona; no hay auto-aprobación por umbral de margen ni de ningún otro criterio.

## Capacidades

### Capacidades Nuevas

- `product-scout`: pipeline de investigación de productos — obtención de señales reales, emparejamiento con catálogo de proveedor, cálculo de margen neto, y endpoints de admin para listar/ver/aprobar candidatos.

### Capacidades Modificadas

_Ninguna — este es el primer cambio del proyecto; `openspec/specs/` está vacío._

## Impacto

- **Código nuevo**: `backend/src/integrations/metaAdLibrary/`, `backend/src/integrations/tiktokCreativeCenter/`, `backend/src/integrations/googleTrends/`, `backend/src/integrations/bigbuy/` (implementa el contrato `ClienteProveedor`), `backend/src/integrations/tipos/clienteProveedor.ts` (interfaz compartida), `backend/src/services/servicioProductScout.ts`, `backend/src/services/margenNeto.ts` (función compartida), `backend/src/repositories/repositorioCandidatoProducto.ts`, `repositorioSenalInvestigacion.ts`, `repositorioProductoProveedor.ts`, `backend/src/controllers/` y `backend/src/routes/` bajo `/api/admin/candidatos-producto`.
- **Esquema**: nuevas tablas Prisma `Nicho`, `CandidatoProducto`, `SenalInvestigacion`, `ProductoProveedor` (ver `docs/data-model.md`).
- **Documentación**: ninguna actualización de `docs/` prevista más allá de lo ya reflejado en `docs/data-model.md` y `docs/api-spec.yml`; si el diseño descubre un campo o regla no documentada, se actualiza antes de implementar.
- **Credenciales nuevas**: `META_AD_LIBRARY_API_TOKEN`, `TIKTOK_CREATIVE_CENTER_API_KEY`, `BIGBUY_API_KEY` (Google Trends normalmente no requiere key). Todas de solo lectura — ninguna de estas APIs puede gastar dinero.
- **Sin impacto en frontend** en este cambio.
