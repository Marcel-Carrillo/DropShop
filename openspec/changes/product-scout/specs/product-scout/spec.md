## ADDED Requirements

### Requirement: Candidato de producto respaldado por señal real
El sistema NO DEBE crear ni actualizar un `CandidatoProducto` a menos que exista al menos una `SenalInvestigacion` real y con timestamp vinculada a él. Ningún campo derivado de investigación puede persistirse sin su `SenalInvestigacion` correspondiente.

#### Scenario: Intento de crear candidato sin señal de investigación
- **WHEN** el pipeline intenta persistir un `CandidatoProducto` sin ninguna `SenalInvestigacion` vinculada
- **THEN** el sistema rechaza la persistencia y no crea el registro

#### Scenario: Creación de candidato con señal real vinculada
- **WHEN** el pipeline persiste un `CandidatoProducto` con al menos una `SenalInvestigacion` cuyo `fuente`, `obtenidoEn`, y `cargaUtil` provienen de una llamada real a una API externa
- **THEN** el sistema crea el `CandidatoProducto` y lo vincula a esa `SenalInvestigacion`

### Requirement: Obtención de señales de investigación reales
El sistema DEBE obtener señales de investigación desde Meta Ad Library API, TikTok Creative Center, y Google Trends, y persistir cada obtención como una `SenalInvestigacion` con `fuente`, `obtenidoEn`, y un subconjunto estructurado del payload real. El sistema NO DEBE sintetizar un valor plausible cuando una llamada falla o devuelve datos parciales.

#### Scenario: Obtención exitosa de señal desde Meta Ad Library
- **WHEN** se ejecuta el pipeline para un `Nicho` y Meta Ad Library API responde con anuncios activos
- **THEN** el sistema persiste una `SenalInvestigacion` con `fuente: meta_ad_library`, `obtenidoEn` con el timestamp real de la llamada, y el payload estructurado de la respuesta

#### Scenario: Fallo de API externa no genera dato fabricado
- **WHEN** una llamada a TikTok Creative Center o Google Trends falla o devuelve un error
- **THEN** el sistema registra el fallo de forma explícita (estado tipado de error o "no disponible") y no crea una `SenalInvestigacion` con datos inventados

#### Scenario: Límite de tasa distinguido de cero resultados
- **WHEN** un proveedor externo devuelve un error de límite de tasa
- **THEN** el sistema lo trata como un estado de error distinguible y NO lo registra como si la búsqueda hubiera devuelto cero resultados

### Requirement: Emparejamiento con catálogo de proveedor
El sistema DEBE intentar emparejar cada `CandidatoProducto` con uno o más `ProductoProveedor` de los proveedores de catálogo activos, a través del contrato genérico `ClienteProveedor`, nunca acoplando la lógica del servicio a un proveedor concreto. En este cambio, el único proveedor activo es `bigbuy`; `spocket`, `innovagoods`, `alibaba_group`, `zentrada`, y `dp` quedan listados en el modelo de datos pero sin cliente implementado. Cuando no se encuentra ninguna coincidencia, el sistema NO DEBE inventar un coste ni un margen.

#### Scenario: Coincidencia encontrada en un proveedor activo
- **WHEN** el pipeline encuentra, a través de un `ClienteProveedor` activo (por ejemplo `bigbuy`), un artículo del catálogo que coincide con el `CandidatoProducto`
- **THEN** el sistema persiste un `ProductoProveedor` vinculado con `nombreProveedor`, `precioCoste`, `tasaIva`, `estadoStock`, y `obtenidoEn` reales

#### Scenario: Sin coincidencia en ningún proveedor activo
- **WHEN** el pipeline no encuentra ningún artículo que coincida con el `CandidatoProducto` en ninguno de los `ClienteProveedor` activos
- **THEN** el sistema persiste el `CandidatoProducto` sin `ProductoProveedor` vinculado y con `margenNetoEstimado` en `null`, nunca con un valor estimado a mano

### Requirement: Cálculo de margen neto
El sistema DEBE calcular `margenNetoEstimado` usando una única función compartida que reciba precio de venta, coste de proveedor, tasa de IVA, comisión de pasarela, y CPA estimado. El sistema NO DEBE calcular ni mostrar un margen bruto como si fuera neto.

#### Scenario: Margen neto calculado con datos completos
- **WHEN** un `CandidatoProducto` tiene `ProductoProveedor` vinculado con coste e IVA, y existe un CPA estimado disponible
- **THEN** el sistema calcula `margenNetoEstimado` como precio de venta menos coste, IVA, comisión de pasarela, y CPA estimado, y lo persiste

#### Scenario: Datos incompletos para el cálculo de margen
- **WHEN** falta el coste de proveedor o el CPA estimado para un `CandidatoProducto`
- **THEN** el sistema deja `margenNetoEstimado` en `null` en vez de calcular o mostrar una cifra parcial o estimada como si fuera completa

### Requirement: Listado de candidatos de producto vía API de admin
`GET /candidatos-producto` DEBE devolver la lista de candidatos sin exponer coste de proveedor en bruto, referencias de proveedor, ni credenciales de ninguna API externa.

#### Scenario: Listado exitoso
- **WHEN** una persona autenticada en el dashboard de admin solicita `GET /candidatos-producto`
- **THEN** el sistema responde `200` con la lista de candidatos, su `estado`, y su `margenNetoEstimado` cuando exista

#### Scenario: La respuesta no expone credenciales ni referencias en bruto de proveedor
- **WHEN** se sirve cualquier respuesta de `GET /candidatos-producto` o `GET /candidatos-producto/{id}`
- **THEN** el cuerpo de la respuesta nunca incluye `refProveedor`, ni ningún token o credencial de Meta, TikTok, Google, o BigBuy

### Requirement: Detalle de candidato con señales y desglose de margen
`GET /candidatos-producto/{id}` DEBE devolver el candidato con sus `SenalInvestigacion` (fuente y timestamp) y el desglose completo del cálculo de margen, o `404` si no existe.

#### Scenario: Detalle de candidato existente
- **WHEN** se solicita `GET /candidatos-producto/{id}` para un `CandidatoProducto` existente
- **THEN** el sistema responde `200` con las señales de investigación vinculadas (fuente y `obtenidoEn`) y el desglose del cálculo de margen neto

#### Scenario: Candidato inexistente
- **WHEN** se solicita `GET /candidatos-producto/{id}` para un id que no existe
- **THEN** el sistema responde `404`

### Requirement: Aprobación manual de candidato de producto
`POST /candidatos-producto/{id}/aprobar` DEBE requerir que el candidato tenga al menos una `SenalInvestigacion` y un `margenNetoEstimado` no nulo antes de establecer `aprobadoEn`/`aprobadoPor` y cambiar `estado` a `aprobado`. No existe ninguna otra vía en este cambio para que un candidato pase a `aprobado`.

#### Scenario: Aprobación exitosa
- **WHEN** una persona envía `POST /candidatos-producto/{id}/aprobar` para un candidato con señal de investigación y margen neto calculado
- **THEN** el sistema establece `aprobadoEn` y `aprobadoPor`, cambia `estado` a `aprobado`, y responde `200`

#### Scenario: Intento de aprobar sin señal de investigación
- **WHEN** se envía `POST /candidatos-producto/{id}/aprobar` para un candidato sin ninguna `SenalInvestigacion` vinculada
- **THEN** el sistema responde `409` y no cambia el `estado` del candidato

#### Scenario: Intento de aprobar sin margen calculado
- **WHEN** se envía `POST /candidatos-producto/{id}/aprobar` para un candidato cuyo `margenNetoEstimado` es `null`
- **THEN** el sistema responde `409` y no cambia el `estado` del candidato
