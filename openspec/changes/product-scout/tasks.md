## 0. Rama de Feature (DEBE SER EL PRIMER PASO)

- [ ] 0.1 Aplicar `ai-specs/skills/using-git-worktrees/SKILL.md` para decidir si trabajar en el checkout actual o en un worktree dedicado.
- [ ] 0.2 Crear la rama `feature/product-scout` desde `develop` (nunca desde `master`/`main`).

## 1. Esquema de Datos (Prisma)

- [ ] 1.1 Añadir los modelos `Nicho`, `CandidatoProducto`, `SenalInvestigacion`, `ProductoProveedor` al `schema.prisma` según `docs/data-model.md`.
- [ ] 1.2 Generar y aplicar la migración inicial de Prisma.
- [ ] 1.3 Actualizar `docs/data-model.md` si algún campo o relación final difiere de lo ya documentado.

## 2. Función Compartida de Margen Neto

- [ ] 2.1 Implementar `backend/src/services/margenNeto.ts` con `calcularMargenNeto({ precioVenta, precioCoste, tasaIva, comisionPasarela, cpaEstimado })`.
- [ ] 2.2 Tests unitarios de `margenNeto.ts`: caso con datos completos, caso con coste faltante, caso con CPA faltante (debe devolver `null`, nunca un valor parcial).

## 3. Clientes de Integración (solo lectura)

- [ ] 3.1 Cliente Meta Ad Library API en `backend/src/integrations/metaAdLibrary/`.
- [ ] 3.2 Cliente TikTok Creative Center en `backend/src/integrations/tiktokCreativeCenter/`.
- [ ] 3.3 Evaluar y fijar la librería Node no oficial para Google Trends (ver Pregunta Abierta en `design.md`); implementar `backend/src/integrations/googleTrends/`.
- [ ] 3.4 Definir el contrato compartido `ClienteProveedor` en `backend/src/integrations/tipos/clienteProveedor.ts` (`buscarProductos(termino): Promise<ProductoProveedorCandidato[]>`).
- [ ] 3.5 Cliente BigBuy API en `backend/src/integrations/bigbuy/` implementando `ClienteProveedor` (catálogo, coste, IVA, stock).
- [ ] 3.6 Backoff exponencial con tope de reintentos y distinción explícita entre error de límite de tasa y "cero resultados" en los clientes de este cambio.
- [ ] 3.7 Añadir `META_AD_LIBRARY_API_TOKEN`, `TIKTOK_CREATIVE_CENTER_API_KEY`, `BIGBUY_API_KEY` a `.env.example` y `docs/development_guide.md`.
- [ ] 3.8 No implementar los clientes de Spocket, InnovaGoods, Alibaba Group, Zentrada, ni DP en este cambio — confirmar primero su tipo de acceso (ver `design.md` Preguntas Abiertas) en un cambio de OpenSpec separado.

## 4. Repositorios

- [ ] 4.1 `repositorioCandidatoProducto.ts`.
- [ ] 4.2 `repositorioSenalInvestigacion.ts`.
- [ ] 4.3 `repositorioProductoProveedor.ts`.

## 5. Servicio product-scout

- [ ] 5.1 `servicioProductScout.ts`: orquesta los clientes de integración, crea `SenalInvestigacion` en cada obtención, intenta el emparejamiento contra la lista de `ClienteProveedor` activos (solo `bigbuy` en este cambio), calcula el margen neto vía `margenNeto.ts`, y persiste el `CandidatoProducto`. El servicio recibe la lista de proveedores activos inyectada, nunca importa `bigbuy` directamente.
- [ ] 5.2 Aplicar la regla: nunca persistir un `CandidatoProducto` sin al menos una `SenalInvestigacion` vinculada.
- [ ] 5.3 Implementar la acción de aprobación: valida que exista señal de investigación y `margenNetoEstimado` no nulo antes de establecer `aprobadoEn`/`aprobadoPor`; devuelve conflicto de negocio si falta alguno de los dos.

## 6. API de Admin

- [ ] 6.1 `GET /api/admin/candidatos-producto`.
- [ ] 6.2 `GET /api/admin/candidatos-producto/:id`.
- [ ] 6.3 `POST /api/admin/candidatos-producto/:id/aprobar`.
- [ ] 6.4 Verificar que ningún DTO de respuesta serialice `refProveedor` ni ninguna credencial de Meta/TikTok/Google/BigBuy.

## 7. Revisar y Actualizar Tests Unitarios Existentes (OBLIGATORIO)

- [ ] 7.1 Como es el primer cambio del proyecto, no hay tests previos que revisar; crear la suite base de Jest para servicios y repositorios nuevos (objetivo 90% de cobertura en `servicioProductScout.ts` y `margenNeto.ts`).

## 8. Ejecutar Tests Unitarios y Verificar Estado de la Base de Datos (OBLIGATORIO)

- [ ] 8.1 Capturar la línea base de la base de datos (conteos de `CandidatoProducto`, `SenalInvestigacion`, `ProductoProveedor`).
- [ ] 8.2 Ejecutar los tests unitarios de los módulos modificados y la suite completa.
- [ ] 8.3 Verificar el estado post-test de la base de datos y restaurarlo si se mutó.
- [ ] 8.4 Crear informe en `openspec/changes/product-scout/reports/YYYY-MM-DD-step-8-unit-test-and-db-verification.md`.

## 9. Testing Manual de Endpoints con curl (OBLIGATORIO — EL AGENTE DEBE EJECUTARLO)

- [ ] 9.1 Probar con curl `GET /candidatos-producto`, `GET /candidatos-producto/{id}` (200 y 404), y `POST /candidatos-producto/{id}/aprobar` (200 y 409 por falta de señal o de margen).
- [ ] 9.2 Restaurar el estado de la base de datos después de las pruebas de aprobación.
- [ ] 9.3 Crear informe en `openspec/changes/product-scout/reports/YYYY-MM-DD-step-9-curl-endpoint-testing.md`.

## 10. Verificación Real/Sandbox de API Externa (OBLIGATORIO — EL AGENTE DEBE EJECUTARLO)

- [ ] 10.1 Ejecutar cada cliente de integración contra la API real o sandbox del proveedor: Meta Ad Library, TikTok Creative Center, Google Trends, BigBuy.
- [ ] 10.2 Documentar la forma real de la respuesta recibida de cada proveedor.
- [ ] 10.3 Verificar que la `SenalInvestigacion`/`ProductoProveedor` correspondiente se persistió con `obtenidoEn` y payload reales, no un valor de relleno.
- [ ] 10.4 Verificar que los caminos de límite de tasa y error de autenticación se ejercitaron o se razonaron explícitamente.
- [ ] 10.5 Crear informe en `openspec/changes/product-scout/reports/YYYY-MM-DD-step-10-external-api-verification.md`.

## 11. Testing E2E de Dashboard — No Aplica

Este cambio no incluye UI de dashboard (ver "No-objetivos" en `proposal.md`); no se requiere el Paso N+3 de `docs/openspec-tasks-mandatory-steps.md`.

## 12. Actualizar Documentación Técnica (OBLIGATORIO)

- [ ] 12.1 Actualizar `docs/data-model.md` si el esquema final de Prisma difiere de lo documentado.
- [ ] 12.2 Actualizar `docs/api-spec.yml` si algún endpoint difiere de lo ya especificado.
- [ ] 12.3 Actualizar `docs/development_guide.md` con las variables de entorno nuevas y el comando de test.

## 13. Commit y Crear Pull Request (OBLIGATORIO — ÚLTIMO PASO)

- [ ] 13.1 Cargar y aplicar `ai-specs/skills/commit/SKILL.md` antes de ejecutar cualquier comando de Git.
- [ ] 13.2 Verificar que todas las tareas anteriores están marcadas `[x]`, los informes existen, la documentación está actualizada, y no hay `.env`/secretos/`node_modules` en staging.
- [ ] 13.3 Crear el commit siguiendo Conventional Commits, referenciando el cambio de OpenSpec `product-scout`.
- [ ] 13.4 Subir la rama al remoto.
- [ ] 13.5 Crear la Pull Request con `gh pr create --base develop`, incluyendo resumen y estado de verificación.
- [ ] 13.6 Informar la URL de la PR en el chat.
