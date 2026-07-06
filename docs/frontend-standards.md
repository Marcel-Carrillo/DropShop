---

description: Estándares de frontend para el dashboard interno de admin de DropShop.
alwaysApply: true

---

# Estándares de Frontend

## 1. Alcance

Este frontend es **únicamente un dashboard interno de admin**. No hay tienda de cara al cliente en este repositorio — los clientes interactúan directamente con Shopify. El dashboard existe para que una persona pueda revisar los candidatos de product-scout, el contenido generado y las campañas de anuncios, y registrar las validaciones de aprobación requeridas por `docs/base-standards.md` §4.

## 2. Stack Tecnológico

* React, TypeScript
* React Router para navegación
* React Bootstrap para componentes de UI
* Axios para comunicación con la API
* Estado local de componente (`useState`/`useEffect`) — sin librería de estado global salvo aprobación explícita

## 3. Arquitectura

* **Capa de servicios** (`frontend/src/services/`): `servicioCandidatoProducto.ts`, `servicioActivoContenido.ts`, `servicioCampana.ts`, `servicioTienda.ts` — un módulo por recurso de la API de admin, llamando a `/api/admin/...`.
* **Componentes** (`frontend/src/components/`): componentes funcionales con hooks, React Bootstrap para Card/Table/Badge/Alert/Spinner/Form.
* **Enrutado** (`frontend/src/App.tsx`): rutas definidas centralmente.

## 4. Rutas Recomendadas

* `/candidatos-producto`
* `/candidatos-producto/:id` — vista de detalle: señales de investigación, desglose de margen, acción de aprobar/rechazar
* `/contenido` — activos de contenido generado, filtrables por candidato de producto
* `/campanas`
* `/campanas/:id` — seguimiento de gasto, estado del criterio de eliminación, acción de activar/eliminar
* `/tiendas` — tienda(s) Shopify conectada(s)

## 5. Reglas de UI

* Toda pantalla que permita a una persona aprobar un producto para publicación en Shopify o activar gasto publicitario debe mostrar la evidencia subyacente (señales de investigación con fuente + timestamp, desglose de margen, cálculo de presupuesto) junto a la acción de aprobación — nunca solo un botón desnudo de "Aprobar".
* Los estados de carga y error deben manejarse explícitamente en todo componente que obtenga datos.
* Los datos de coste de proveedor y margen son de uso exclusivamente interno; hoy no hay ninguna vista de cara al cliente que proteger aquí, pero se debe mantener el patrón de no ampliar despreocupadamente lo que una futura vista pública podría exponer.
* URL base de la API configurable por entorno vía `REACT_APP_API_URL`.

## 6. Testing

* React Testing Library para tests de componentes.
* Usar consultas `findBy*` para aserciones asíncronas en lugar de `waitFor` + `getBy*`.
* Playwright para cobertura E2E de los flujos de aprobar/rechazar y activación de campaña una vez que existan.
