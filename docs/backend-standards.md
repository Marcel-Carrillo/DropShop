---

description: Arquitectura de backend, convenciones de servicios, base de datos y estándares de testing para el backend de DropShop.
alwaysApply: true

---

# Estándares de Backend

## 1. Stack Tecnológico

* Node.js, TypeScript
* Express para la API interna de admin (`/api/admin/...`)
* Prisma ORM + PostgreSQL para persistencia
* Jest para testing
* Los jobs programados corren como scripts de Node/tareas estilo cron (el runner está por decidir — no asumir un producto concreto de cola de trabajos sin aprobación del usuario)

## 2. Arquitectura

Este backend está orientado a pipelines/servicios, no es una API CRUD en capas DDD completa como un backend de tienda tradicional. No hay tienda de cara al cliente en este repositorio — Shopify es la tienda. El backend existe para ejecutar tres pipelines y exponer su estado al dashboard de admin:

* **product-scout**: obtiene señales de investigación, puntúa candidatos de producto, persiste coincidencias de `CandidatoProducto` + `SenalInvestigacion` + `ProductoProveedor`.
* **content-generator**: llama a la API de Claude para producir registros de `ActivoContenido` (copy, guiones de anuncio) para un `CandidatoProducto` aprobado.
* **store-sync**: publica un `CandidatoProducto` aprobado en Shopify mediante la Admin API, creando registros de `ProductoTienda`.

Cada pipeline se estructura en tres capas:

1. **Clientes de integración** (`backend/src/integrations/`) — un módulo por API externa (Shopify, Meta Ad Library, Meta Marketing, TikTok Creative Center, Google Trends, BigBuy y demás proveedores, Claude). Ver `docs/integrations-standards.md` para las reglas que rigen esta capa. Los servicios del backend nunca deben llamar directamente a una API externa; deben llamar al cliente de integración.
2. **Servicios** (`backend/src/services/`) — orquestan la lógica de negocio: `servicioProductScout.ts`, `servicioGeneradorContenido.ts`, `servicioSyncTienda.ts`, `servicioCampana.ts`. Los servicios llaman a los clientes de integración y a los repositorios, aplican las reglas de negocio (cálculo de margen, reglas de presupuesto, validaciones de aprobación), y son el núcleo testeable por unidad del sistema.
3. **Repositorios** (`backend/src/repositories/`) — acceso a datos basado en Prisma, uno por agregado (`repositorioCandidatoProducto.ts`, `repositorioActivoContenido.ts`, `repositorioCampanaPublicitaria.ts`, etc.). Los servicios nunca llaman a Prisma directamente.

La capa de presentación (`backend/src/controllers/`, `backend/src/routes/`) es una API de admin de Express delgada, usada solo por el dashboard interno — no hay ninguna API pública de cara al cliente en este repositorio.

## 3. Reglas de Negocio Aplicadas en Código

* Un `CandidatoProducto` no puede crearse ni actualizarse sin al menos una `SenalInvestigacion` vinculada que lleve una fuente real y un timestamp de obtención.
* El cálculo de margen debe ser una única función/módulo compartido (no duplicado por funcionalidad) que reciba coste del proveedor, tasa de IVA, tasa de comisión de la pasarela y CPA estimado, y devuelva el margen neto — nunca exponer un atajo de "solo margen bruto" en la capa de dominio.
* La validación del presupuesto publicitario debe aplicar las reglas de gasto mínimo/criterio de eliminación de `docs/base-standards.md` §4 antes de que una campaña pueda marcarse como "en prueba".
* Publicar un `CandidatoProducto` en Shopify (store-sync) y activar una `CampanaPublicitaria` con presupuesto real deben requerir ambos que se establezca un campo `aprobadoEn`/`aprobadoPor` — aplicar esto en la capa de servicio, no solo en la UI.
* Los campos de coste de proveedor nunca deben incluirse en ningún DTO devuelto por la API de admin a un rol que no sea admin interno (actualmente solo hay un rol, pero el campo debe mantenerse explícitamente opt-in en lugar de serializar objetos completos de Prisma).

## 4. Manejo de Errores

* Los clientes de integración traducen los errores de la API externa (límites de tasa, fallos de autenticación, respuestas malformadas) en errores de dominio tipados (p. ej. `ExternalApiRateLimitError`, `ExternalApiAuthError`) — los servicios no deben filtrar errores crudos de HTTP/SDK a los controladores.
* Los controladores mapean los errores de dominio a códigos de estado HTTP: 200, 201, 400, 404, 409, 422 (violación de regla de negocio, p. ej. falta de aprobación), 500.
* Nunca dejar que un fallo de API externa produzca silenciosamente un valor de respaldo fabricado — mostrar el fallo explícitamente (ver `docs/base-standards.md` §1 Solo Datos Reales).

## 5. Testing

* Tests unitarios con Jest para servicios y repositorios, objetivo de 90% de cobertura en servicios (lógica de negocio).
* Los clientes de integración deben tener tests de contrato que corran contra fixtures grabadas de respuestas reales de la API (capturadas una vez desde la API sandbox/en vivo), no formas de mock inventadas a mano — esto mantiene los mocks fieles a lo que realmente devuelve la API real.
* Prefijar los parámetros de test no usados con `_`, evitar `any`, replicar los patrones existentes de `jest.mock()` una vez establecidos.

## 6. Scripts y Jobs

* La investigación de producto y la generación de contenido corren como scripts/jobs invocados explícitamente, no como demonios siempre activos, hasta que el volumen justifique un scheduler.
* Cada ejecución de job debe registrarse con: qué pipeline corrió, qué obtuvo/produjo, y cualquier error — suficiente para reconstruir por qué un `CandidatoProducto` o `ActivoContenido` luce como luce.
