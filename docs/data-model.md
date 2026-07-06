---

description: Modelo de datos de DropShop — entidades, campos, relaciones y reglas de validación.
alwaysApply: false

---

# Modelo de Datos

Este es el documento de referencia para entidades, relaciones y reglas de persistencia. Actualizar este archivo cada vez que cambie el esquema de Prisma.

## Resumen de Entidades

* `Nicho` — una categoría/vertical de producto que se está explorando (p. ej. "accesorios para mascotas").
* `CandidatoProducto` — un producto identificado por product-scout como posible ganador.
* `SenalInvestigacion` — un único dato real, obtenido y con timestamp que respalda a un `CandidatoProducto`.
* `ProductoProveedor` — un artículo del catálogo de BigBuy emparejado con un `CandidatoProducto`.
* `Tienda` — una tienda Shopify conectada.
* `ProductoTienda` — un producto publicado en una `Tienda` a partir de un `CandidatoProducto` aprobado.
* `ActivoContenido` — copy o guion de anuncio generado para un `CandidatoProducto`.
* `CampanaPublicitaria` — una campaña de anuncios (empezando por Meta Ads) para un `CandidatoProducto`.
* `CreatividadAnuncio` — una creatividad específica dentro de una `CampanaPublicitaria`, que referencia un `ActivoContenido`.
* `RegistroGastoAnuncio` — una instantánea diaria/periódica de gasto y rendimiento para una `CreatividadAnuncio`.

## Entidades

### Nicho

* `id`
* `nombre`
* `notas`
* `creadoEn`

### CandidatoProducto

* `id`
* `nichoId` → `Nicho`
* `nombre`
* `estado`: `candidato` | `aprobado` | `rechazado` | `activo` | `eliminado`
* `margenNetoEstimado`: calculado a partir del coste del `ProductoProveedor` vinculado + tasa de IVA + comisión de la pasarela de pago + CPA estimado (ver `docs/base-standards.md` §4) — nunca guardar una cifra de margen bruto como si fuera neto.
* `aprobadoEn`, `aprobadoPor`: obligatorios antes de que `estado` pueda pasar a `aprobado` o `activo`.
* `creadoEn`

Validación: un `CandidatoProducto` no puede crearse sin al menos una `SenalInvestigacion` vinculada.

### SenalInvestigacion

* `id`
* `candidatoProductoId` → `CandidatoProducto`
* `fuente`: `meta_ad_library` | `tiktok_creative_center` | `google_trends` | `bigbuy` | `spocket` | `innovagoods` | `alibaba_group` | `zentrada` | `dp`
* `obtenidoEn`
* `cargaUtil`: subconjunto estructurado de la respuesta cruda de la API
* `creadoEn`

Este es el registro de trazabilidad exigido por la regla "Solo Datos Reales" — ningún campo de `CandidatoProducto` derivado de investigación puede existir sin una `SenalInvestigacion` correspondiente.

### ProductoProveedor

* `id`
* `candidatoProductoId` → `CandidatoProducto`
* `nombreProveedor`: `bigbuy` | `spocket` | `innovagoods` | `alibaba_group` | `zentrada` | `dp` — string tipo-enum, extensible. Solo `bigbuy` tiene cliente de integración implementado en el cambio `product-scout`; el resto están pendientes de confirmar su tipo de acceso (API, feed, o panel manual) antes de implementarse (ver `docs/integrations-standards.md` §1).
* `refProveedor`
* `precioCoste`
* `tasaIva`
* `estadoStock`
* `obtenidoEn`

`precioCoste` y `refProveedor` son de uso exclusivamente interno y nunca deben serializarse en una respuesta que pudiera llegar a algo de cara al cliente (hoy no existe tal cosa, pero el campo debe ser opt-in explícito, no serializado por defecto).

### Tienda

* `id`
* `dominioShopify`
* `refCredenciales`: referencia a dónde se guarda el token de la Admin API (nombre de variable de entorno o clave del gestor de secretos) — nunca el token en sí.
* `creadoEn`

### ProductoTienda

* `id`
* `tiendaId` → `Tienda`
* `candidatoProductoId` → `CandidatoProducto`
* `idProductoShopify`
* `publicadoEn`
* `publicadoPor`

Validación: no puede crearse a menos que el `CandidatoProducto.estado` vinculado sea `aprobado` y `aprobadoPor` esté establecido.

### ActivoContenido

* `id`
* `candidatoProductoId` → `CandidatoProducto`
* `tipo`: `copy_producto` | `copy_oferta` | `copy_email` | `guion_anuncio`
* `versionPrompt`: identifica qué plantilla de prompt produjo esto (ver `docs/integrations-standards.md` §5)
* `contenido`
* `generadoEn`

### CampanaPublicitaria

* `id`
* `candidatoProductoId` → `CandidatoProducto`
* `plataforma`: `meta` (futuro: `tiktok`)
* `estado`: `borrador` | `prueba` | `activa` | `eliminada`
* `presupuestoDiario`, `presupuestoTotalComprometido`
* `aprobadoEn`, `aprobadoPor`: obligatorios antes de que `estado` pueda pasar a `prueba` o `activa`, y el presupuesto debe cumplir la regla de gasto mínimo de `docs/base-standards.md` §4.
* `creadoEn`

### CreatividadAnuncio

* `id`
* `campanaPublicitariaId` → `CampanaPublicitaria`
* `activoContenidoId` → `ActivoContenido`
* `estado`: `borrador` | `prueba` | `eliminada`

### RegistroGastoAnuncio

* `id`
* `creatividadAnuncioId` → `CreatividadAnuncio`
* `fecha`
* `gasto`
* `conteoAnadirCarrito`
* `cpa`
* `obtenidoEn`: cuándo se obtuvo esto desde la Meta Marketing API (equivalente a una `SenalInvestigacion` para datos de gasto — se aplica la misma regla de trazabilidad)

Validación: la comprobación del criterio de eliminación (50€ de gasto, cero "añadir al carrito") se calcula a partir de esta tabla, no se introduce a mano.

## Principios Clave de Diseño

* Todo número usado en una decisión de continuar/no continuar (margen, presupuesto, gasto, añadir al carrito) se puede trazar hasta una `SenalInvestigacion`, `ProductoProveedor` o `RegistroGastoAnuncio` con un timestamp de obtención real — nunca un campo de texto libre o alucinado.
* Las validaciones de aprobación (`aprobadoEn`/`aprobadoPor`) son campos de primera clase, no solo estado de UI, en toda entidad que dispare gasto real o una publicación en vivo en Shopify.
* Los datos de coste de proveedor (`ProductoProveedor.precioCoste`) se mantienen separados de cualquier cosa que en el futuro pudiera exponerse de cara al cliente.

## Consideraciones Futuras

* Varios proveedores además de BigBuy (Spocket, InnovaGoods, Alibaba Group, Zentrada, DP): `ProductoProveedor.nombreProveedor` ya es un campo de tipo string tipo-enum que los lista a todos; cada uno se activa cuando su cliente de integración en `src/integrations/<proveedor>/` esté implementado, sin romper el esquema.
* Varias plataformas de anuncios además de Meta: `CampanaPublicitaria.plataforma` y `SenalInvestigacion.fuente` ya son extensibles.
* Automatizar las validaciones actualmente manuales: mantener `aprobadoPor` nullable-por-rol en lugar de eliminar el campo cuando llegue la automatización.
