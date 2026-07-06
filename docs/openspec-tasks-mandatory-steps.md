---

description: Aplica los pasos obligatorios de openspec/config.yaml al crear artefactos tasks.md y asegura que el agente ejecute todos los tests manuales
alwaysApply: true

---

# Tareas de OpenSpec: Aplicación de Pasos Obligatorios

---

## REGLA CRÍTICA — MARCADO EN TIEMPO REAL DE CASILLAS DE TAREA (LEER ESTO PRIMERO)

**Esta regla aplica siempre, sin excepción, desde la primera subtarea hasta la última.**

Cada vez que se termine una subtarea, editar `tasks.md` en disco **en ese momento** y cambiar `- [ ]` por `- [x]`. Ni al final de la sesión, ni antes de archivar, ni en lote: **inmediatamente**, una a una, a medida que cada subtarea se completa.

**Cómo aplicarlo:**

* Implementar la tarea 1.1 → editar `tasks.md` → marcar `[x]` → continuar con 1.2.
* Implementar la tarea 1.2 → editar `tasks.md` → marcar `[x]` → continuar con 1.3.
* Si la sesión se interrumpe, el estado de `tasks.md` en disco debe reflejar exactamente lo que se completó hasta ese punto.

**Regla por tipo de tarea:**

* **Tareas de implementación** (código, tests, componentes del dashboard, clientes de integración, docs): marcar `[x]` tan pronto esa subtarea termine y se verifique localmente.
* **Tareas de verificación** (tests unitarios, curl, E2E, commit/PR): marcar `[x]` solo después de que se cumplan los criterios de ese paso (tests pasados, BD restaurada, informe creado). Ver secciones 3, 7 y 8.

---

Al crear o actualizar artefactos `tasks.md` en cambios de OpenSpec, DEBES:

## 1. Leer primero openspec/config.yaml

**ANTES** de crear o actualizar cualquier archivo `tasks.md`, DEBES leer `openspec/config.yaml` para entender los pasos obligatorios específicos de backend/frontend/integraciones, las convenciones de nombrado de ramas, los requisitos de estructura de tareas y los requisitos de testing/documentación.

## 2. Pasos Obligatorios

Todas las tareas de implementación DEBEN incluir estos pasos en el orden correcto:

### Paso 0: Crear Rama de Feature (DEBE SER EL PRIMERO)

* **Origen de la rama**: Las ramas de feature DEBEN crearse desde `develop`, nunca desde `master`/`main`.
* **Nombrado de rama**: `feature/[nombre-del-cambio]`
* **Integración de aislamiento**: Antes de ejecutar el Paso 0, aplicar `ai-specs/skills/using-git-worktrees/SKILL.md` para decidir si trabajar en el checkout actual o en un worktree de Git dedicado.
* **Destino de la PR**: La Pull Request creada en el paso final DEBE apuntar a `develop`, nunca a `master`/`main`.

### Pasos Obligatorios (Deben Incluirse):

* **Paso N**: Revisar y Actualizar Tests Unitarios Existentes (OBLIGATORIO)
* **Paso N+1**: Ejecutar Tests Unitarios y Verificar Estado de la Base de Datos (OBLIGATORIO)
* **Paso N+2**: Testing Manual de Endpoints con curl para cambios en la API de admin (OBLIGATORIO) — **EL AGENTE DEBE EJECUTARLO**
* **Paso N+2b**: Verificación Real/Sandbox de API Externa para cambios de integración (OBLIGATORIO cuando se tocan clientes de Shopify/Meta/TikTok/BigBuy/Claude) — **EL AGENTE DEBE EJECUTARLO**
* **Paso N+3**: Testing E2E con Playwright MCP para flujos del dashboard de admin (OBLIGATORIO si aplica) — **EL AGENTE DEBE EJECUTARLO**
* **Paso N+4**: Actualizar Documentación Técnica (OBLIGATORIO)
* **Paso N+5**: Hacer Commit y Crear Pull Request (OBLIGATORIO - ÚLTIMO PASO)

## 3. Requisitos de Testing Manual — El Agente Debe Ejecutarlos

**IMPORTANTE**: El agente de código DEBE realizar él mismo todos los pasos de testing manual. **NUNCA delegar el testing al usuario.**

### Paso N+1: Ejecutar Tests Unitarios y Verificar Estado de la Base de Datos (OBLIGATORIO)

1. Capturar la línea base de la base de datos pre-test para las entidades afectadas (p. ej. recuentos/estado de `CandidatoProducto`, `CampanaPublicitaria`).
2. Ejecutar tests enfocados para el/los módulo(s) modificado(s).
3. Ejecutar la suite de tests más amplia requerida desde `openspec/config.yaml`.
4. Verificar el estado de la base de datos post-test, restaurar si se mutó.
5. Crear informe en `openspec/changes/<nombre-del-cambio>/reports/YYYY-MM-DD-step-N+1-unit-test-and-db-verification.md`.
6. Marcar como completo solo después de que los tests pasen y el informe exista.

### Paso N+2: Testing Manual de Endpoints con curl (OBLIGATORIO para cambios en la API de admin)

1. Asegurar que el servidor backend esté corriendo.
2. Testear endpoints GET/POST/PATCH con curl contra `/api/admin/...`, verificando códigos de estado y cuerpos de respuesta.
3. Para operaciones de CREAR/ACTUALIZAR/ELIMINAR, restaurar el estado de la base de datos después del testing.
4. Testear casos de error: falta aprobación (422), datos inválidos (400), no encontrado (404).
5. Crear informe en `openspec/changes/<nombre-del-cambio>/reports/YYYY-MM-DD-step-N+2-curl-endpoint-testing.md`.
6. Marcar como completo solo después de que todos los tests de curl pasen, la BD esté restaurada, y el informe exista.

### Paso N+2b: Verificación Real/Sandbox de API Externa (OBLIGATORIO para cambios en clientes de integración)

Este paso existe porque la corrección de una integración no puede verificarse con datos de mock inventados (ver `docs/integrations-standards.md`).

1. Ejecutar el cliente de integración contra la API sandbox real (o real con límite de tasa) del proveedor tocado (Shopify, Meta, TikTok, Google Trends, BigBuy, Claude).
2. Capturar y documentar la forma real de la respuesta recibida.
3. Verificar que el registro correspondiente `SenalInvestigacion`/`ActivoContenido`/`ProductoTienda` se persistió con un timestamp real de `obtenidoEn`/`generadoEn` y un payload real — no un valor de relleno.
4. Verificar que se ejercitaron o se razonaron explícitamente los caminos de manejo de límite de tasa y error de autenticación.
5. Crear informe en `openspec/changes/<nombre-del-cambio>/reports/YYYY-MM-DD-step-N+2b-external-api-verification.md`.
6. Marcar como completo solo después de que la llamada real/sandbox haya tenido éxito (o exista una excepción documentada y justificada) y el informe esté creado.

### Paso N+3: Testing E2E con Playwright MCP (OBLIGATORIO si se ve afectado el dashboard de admin)

1. Asegurar que tanto el dashboard como el servidor backend estén corriendo.
2. Navegar el dashboard, ejecutar el flujo completo (p. ej. revisar candidato → aprobar → verificar cambio de estado).
3. Testear escenarios de error (p. ej. intentar aprobar sin una señal de investigación).
4. Verificar que la persistencia de datos coincide con el estado de la UI.
5. Restaurar el entorno de test y el estado de la base de datos.
6. Crear informe en `openspec/changes/<nombre-del-cambio>/reports/YYYY-MM-DD-step-N+3-e2e-testing.md`.
7. Marcar como completo solo después de que todos los tests E2E pasen y el informe exista.

## 4. Lista de Verificación

Antes de finalizar cualquier archivo `tasks.md`, verificar:

* [ ] El Paso 0 (Crear Rama de Feature) es el PRIMER paso.
* [ ] Todos los pasos obligatorios de `openspec/config.yaml` están incluidos.
* [ ] Los pasos están numerados secuencialmente y marcados como `(OBLIGATORIO)`.
* [ ] El Paso N+1 incluye la ruta/nombrado del informe.
* [ ] El Paso N+2 incluye la ruta/nombrado del informe para cambios en la API de admin.
* [ ] El Paso N+2b está incluido e incluye la ruta/nombrado del informe para cambios en clientes de integración.
* [ ] El Paso N+3 está incluido si hay cambios en el dashboard.
* [ ] Los pasos de testing manual indican explícitamente `EL AGENTE DEBE EJECUTARLO`.
* [ ] Las tareas incluyen pasos de restauración del estado de la base de datos.
* [ ] El paso de actualización de documentación técnica está incluido.
* [ ] Las reglas de negocio de dominio (solo datos reales, cálculo de margen, reglas de presupuesto, validaciones de aprobación) se reflejan cuando corresponde.

## 5. Cuándo Aplica Esto

Esta regla aplica al crear o actualizar `tasks.md` vía `/opsx:apply`, `/opsx:propose`, o ediciones manuales, para cualquier cambio que toque servicios de backend, clientes de integración, el dashboard de admin, o el modelo de datos.

## 6. Paso N+5: Hacer Commit y Crear Pull Request (OBLIGATORIO — ÚLTIMO PASO)

1. Cargar y aplicar el skill `commit` de `ai-specs/skills/commit/SKILL.md` antes de ejecutar cualquier comando de Git.
2. Verificar la preparación previa al commit: todas las tareas marcadas `[x]`, informes requeridos existentes, documentación actualizada, sin `.env`/secretos/`node_modules`/artefactos de build en staging.
3. Añadir a staging todos los archivos relevantes.
4. Crear el commit siguiendo el formato de Conventional Commits, referenciando el nombre del cambio de OpenSpec y el estado de test/verificación.
5. Subir la rama al remoto origin.
6. Crear la Pull Request con `gh pr create --base develop`, incluyendo resumen, nombre del cambio de OpenSpec y estado de verificación.
7. Informar la URL de la PR en el chat.

**Salvaguardas**:

* No incluir en el commit `.env`, credenciales de API, `node_modules/`, `dist/`, ni `coverage/`.
* No hacer push directo a `master` ni a `develop` — usar siempre la rama de feature.
* No hacer force push sin aprobación explícita del usuario.
* No saltarse este paso — el cambio no está completo hasta que exista la PR.

## 7. Requisitos de Tareas Específicas del Dominio

Al crear o implementar tareas para este proyecto, asegurar que las tareas relevantes consideren:

* Los registros de `CandidatoProducto` nunca deben crearse/mutarse sin una `SenalInvestigacion` real.
* El cálculo de margen debe usar la función compartida de margen neto, nunca un atajo de margen bruto.
* Las reglas de presupuesto publicitario/criterio de eliminación deben aplicarse antes de que una campaña pase a `prueba`/`activa`.
* La publicación en Shopify y el gasto publicitario en vivo requieren una aprobación registrada (`aprobadoEn`/`aprobadoPor`).
* Los costes de proveedor y las credenciales de API nunca deben exponerse a través de la API de admin o el dashboard más allá del uso interno.

## Incumplimiento

Si las tareas se crean sin seguir estos pasos obligatorios, el usuario tendrá que corregir `tasks.md` manualmente. Leer siempre primero `openspec/config.yaml`.

**Si las tareas se implementan sin ejecutar los pasos de verificación manual y de API externa, esta regla se está incumpliendo.**

**Si todas las tareas están completas pero no existe un commit ni una Pull Request, el cambio está incompleto.**
