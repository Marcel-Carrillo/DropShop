---

name: code-auditing
description: Realizar auditorías de calidad de código enfocadas en tarea o exhaustivas, con carga selectiva de contexto, evidencia local-first, y comprobaciones específicas de ecommerce.
version: 1.0.0
--------------

# Skill Code Auditing

Usar este skill para realizar auditorías sistemáticas de calidad de código.

Por defecto, las auditorías deben estar **enfocadas en la tarea** y usar carga selectiva de contexto.

Las auditorías exhaustivas de todo el repositorio solo deben realizarse cuando el usuario lo pida explícitamente.

Este skill debe funcionar para proyectos locales/privados sin Jira, Sentry, GitHub MCP, o MCPs externos.

## Contexto del Proyecto

Este proyecto es DropShop, un backend/dashboard interno que automatiza operaciones de tiendas de dropshipping detrás de una tienda Shopify.

Reglas de dominio críticas:

* Un `CandidatoProducto` nunca debe existir sin una `SenalInvestigacion` real y con timestamp — auditar cualquier ruta de código que pudiera persistir datos fabricados o estimados-como-si-fueran-reales.
* El margen debe calcularse en neto (coste + IVA + comisión de pasarela + CPA); auditar atajos de solo margen bruto.
* Los costes de proveedor, las credenciales de API (Shopify, Meta, TikTok, BigBuy, Claude), y los tokens en bruto nunca deben exponerse a través de la API de admin, el dashboard, o los logs.
* Publicar en Shopify o activar gasto publicitario en vivo debe requerir una aprobación registrada (`aprobadoEn`/`aprobadoPor`).
* Los clientes con capacidad de gasto (Meta Marketing API) deben tener por defecto el modo sandbox/dry-run.

## Cuándo Usarlo

Usar este skill para:

* Auditorías de calidad de código enfocadas en tarea.
* Evaluación de vulnerabilidades de seguridad.
* Identificación de deuda técnica.
* Revisión de código antes de release.
* Verificación de buenas prácticas.
* Detección de código muerto.
* Revisión de uso de dependencias y librerías.
* Soporte de revisión previa al archivado para cambios de OpenSpec.

No ejecutar una auditoría amplia automáticamente después de cada tarea pequeña.

Para el flujo normal de SDD, preferir esta secuencia:

```text
/verify → /adversarial-review → /code-auditing opcional cuando el riesgo o el alcance lo justifiquen
```

## Modos de Auditoría

### 1. Auditoría Enfocada en Tarea

Modo por defecto.

Usar al revisar:

* Un cambio de OpenSpec.
* Una funcionalidad.
* Un módulo de backend.
* Una ruta de frontend.
* Un grupo de endpoints de API.
* Una corrección de bug.
* Una pull request o diff local.

Inspeccionar solo:

* Archivos cambiados.
* Archivos de soporte directamente relacionados.
* Tests relevantes.
* Artefactos de OpenSpec relevantes.
* Documentación relevante.

### 2. Auditoría de Área Específica

Usar cuando el usuario pida un área específica, como:

* Auditoría de backend.
* Auditoría de frontend.
* Auditoría de seguridad.
* Auditoría de API.
* Auditoría del modelo de datos.
* Auditoría de código muerto.
* Auditoría de exposición de datos de proveedor.

Inspeccionar solo los archivos relacionados con esa área.

### 3. Auditoría Exhaustiva

Usar solo cuando se solicite explícitamente.

Este modo puede inspeccionar todo el repositorio y generar un informe amplio de deuda técnica.

Antes de empezar una auditoría exhaustiva, indicar que puede consumir más tiempo y contexto.

## Carga Selectiva de Contexto

Leer siempre:

* `docs/base-standards.md`

Leer documentación adicional solo cuando sea relevante:

### Auditoría de backend

* `docs/backend-standards.md`
* `docs/data-model.md`
* `docs/api-spec.yml`
* `ai-specs/agents/backend-developer.md`

### Auditoría de frontend

* `docs/frontend-standards.md`
* `docs/api-spec.yml`
* `ai-specs/agents/frontend-developer.md`

### Auditoría de documentación o flujo de trabajo

* `docs/documentation-standards.md`
* `docs/openspec-tasks-mandatory-steps.md`
* Archivos relevantes bajo `ai-specs/skills/`
* Archivos relevantes bajo `ai-specs/agents/`

### Auditoría de cambio de OpenSpec

* `openspec/changes/<nombre-del-cambio>/proposal.md`
* `openspec/changes/<nombre-del-cambio>/design.md`
* `openspec/changes/<nombre-del-cambio>/tasks.md`
* `openspec/changes/<nombre-del-cambio>/specs/*/spec.md` relevantes
* Informes relevantes bajo `openspec/changes/<nombre-del-cambio>/reports/` si están presentes

No leer estándares de frontend para auditorías exclusivas de backend salvo que deba analizarse el impacto en frontend.

No leer estándares de backend para auditorías exclusivas de frontend salvo que deba analizarse el impacto en backend o API.

No inspeccionar todo el repositorio por defecto.

## Herramientas Externas y MCPs

Las herramientas externas son opcionales y deben usarse selectivamente.

Usar herramientas configuradas solo cuando aporten valor a la tarea actual.

- GitHub: permitido cuando el usuario ha conectado el repositorio o pide explícitamente operaciones de rama, commit, pull request, revisión, o repositorio.
- Context7: permitido cuando se necesita documentación oficial y actualizada de librerías para React, React Router, React Bootstrap, Express, Prisma, Jest, Playwright, OpenSpec, u otras dependencias del proyecto.
- Jira: opcional, solo si el usuario proporciona un issue de Jira y pide usar Jira.
- Sentry: herramienta futura opcional, solo cuando el proyecto esté desplegado, Sentry esté configurado, y el usuario pida revisión de errores en tiempo de ejecución.
- Playwright MCP: opcional, solo cuando la revisión E2E de frontend aplique y el usuario solicite verificación basada en MCP en navegador.

Para flujos de trabajo locales/privados, usar archivos locales, git diff, tests, informes de curl, documentación, artefactos de OpenSpec, GitHub, y Context7 según corresponda.

No usar herramientas externas indiscriminadamente.
No usar Context7 para cada tarea por defecto.
No usar GitHub para comprobaciones exclusivamente locales salvo que la rama, commit, PR, o estado de repositorio remoto sea relevante.

## Fases de la Auditoría

### Fase 0: Alcance y Línea Base

1. Determinar el modo de auditoría:

   * Enfocada en tarea
   * Área específica
   * Exhaustiva

2. Identificar el alcance:

   * Nombre de cambio de OpenSpec
   * Archivos cambiados
   * Módulo de backend
   * Ruta de frontend
   * Grupo de endpoints de API
   * Área del modelo de datos
   * Área de seguridad

3. Leer solo los archivos de configuración relevantes:

   * `package.json`
   * `tsconfig.json`
   * configuración de linting
   * configuración de testing
   * esquema de Prisma cuando el modelo de datos esté en el alcance
   * artefactos de OpenSpec cuando un cambio de OpenSpec esté en el alcance

4. Usar evidencia local cuando esté disponible:

   * `git status`
   * `git diff`
   * `git diff --stat`
   * salida de tests
   * salida de lint
   * informes de verificación

5. No ejecutar comandos que modifiquen archivos salvo que se solicite explícitamente.

### Fase 1: Descubrimiento

Para auditorías enfocadas en tarea:

1. Listar los archivos cambiados.
2. Agrupar los archivos cambiados por módulo o funcionalidad.
3. Identificar los tests directamente relacionados.
4. Identificar la documentación y artefactos de OpenSpec relevantes.
5. Evitar archivos no relacionados.

Solo para auditorías exhaustivas:

1. Encontrar archivos de código por tipo.
2. Crear una lista de seguimiento.
3. Agrupar archivos por módulo o funcionalidad.

### Fase 2: Análisis de Archivo y Módulo

Analizar los archivos en el alcance en busca de:

* Código muerto.
* Imports, exports, funciones, clases, métodos, variables, y tipos sin usar.
* Code smells y antipatrones.
* Lógica duplicada.
* Validación faltante.
* Manejo de errores faltante.
* Vulnerabilidades de seguridad.
* Problemas de rendimiento.
* Problemas de seguridad de tipos.
* Funciones excesivamente complejas.
* Manejo incorrecto de async o promesas.
* APIs desactualizadas o obsoletas.
* Nombrado o estructura inconsistentes.
* Tests que no prueban el comportamiento.
* Deriva de documentación.

### Fase 3: Análisis de Seguridad y Privacidad

Comprobar:

* Secretos escritos directamente en el código.
* Riesgos de inyección SQL.
* Riesgos de XSS.
* Validación de entrada faltante.
* Comprobaciones de autorización faltantes cuando la autenticación está en el alcance.
* Riesgos de acceso estilo IDOR cuando hay recursos propiedad del usuario en el alcance.
* Datos sensibles expuestos.
* Registro excesivo de datos privados o internos.
* Mensajes de error inseguros.

Para este proyecto, comprobar siempre cuando sea relevante:

* `ProductoProveedor.precioCoste` no se expone a través de la API de admin ni del dashboard.
* Las credenciales de API (Shopify, Meta, TikTok, BigBuy, Claude) nunca se devuelven en la API de admin ni se registran en logs.
* Ningún campo de `CandidatoProducto` derivado de investigación existe sin una `SenalInvestigacion` correspondiente.
* Las cifras de gasto publicitario y margen nunca se fabrican ni se estiman como si fueran datos reales obtenidos.

### Fase 4: Auditoría de Dominio

Aplicar solo las comprobaciones relevantes para el cambio en el alcance.

Comprobar que:

* `ProductoTienda` se usa como la unidad publicada, no `CandidatoProducto` directamente.
* El margen se calcula en neto (coste + IVA + comisión de pasarela + CPA), nunca solo en bruto.
* Los registros de `SenalInvestigacion` capturan la fuente, el timestamp de obtención, y el payload en bruto en el momento de la obtención.
* `CandidatoProducto` y `SenalInvestigacion` no se confunden.
* Un `CandidatoProducto` `rechazado`/`eliminado` no puede generar un `ProductoTienda` ni una `CampanaPublicitaria` activa.
* Las `CampanaPublicitaria`s solo pueden pasar a `prueba`/`activa` desde un `CandidatoProducto` `aprobado` que cumpla la regla de presupuesto mínimo.
* El estado de investigación/aprobación y el estado de campaña/gasto en vivo permanecen como campos separados.
* Los valores de estado de `CandidatoProducto`, `CampanaPublicitaria`, y `CreatividadAnuncio` no se mezclan.
* Las validaciones manuales de aprobación siguen siendo el supuesto por defecto de la v1 salvo que se cambien explícitamente.

### Fase 5: Auditoría de Tests y Verificación

Revisar si los tests cubren:

* Camino feliz.
* Errores de validación.
* Casos de no-encontrado.
* Casos de conflicto.
* Casos no autorizados o prohibidos cuando la autenticación está en el alcance.
* Casos límite.
* Comprobaciones de exposición de datos.
* Casos de regresión.
* Transiciones de estado.
* Reglas de persistencia en base de datos.
* Esquemas de respuesta de API.

Para cambios de endpoint de backend, comprobar si existe verificación con curl cuando lo requiere `docs/openspec-tasks-mandatory-steps.md`.

Para cambios de flujo de frontend, comprobar si existe verificación E2E cuando aplica.

### Fase 6: Verificación de Buenas Prácticas

Usar documentación oficial solo cuando sea necesario.

No obtener ni leer documentación oficial para cada librería por defecto.

Usar documentación oficial cuando:

* El código usa un patrón de librería desconocido o incierto.
* La implementación parece depender de comportamiento no documentado.
* Existe riesgo de usar APIs obsoletas.
* El usuario pide explícitamente verificación de buenas prácticas.

Comprobar:

* Convenciones del framework.
* Uso de librerías.
* Patrones de TypeScript.
* Patrones de componentes React.
* Patrones de ruta/controlador de Express.
* Patrones de uso de Prisma.
* Patrones de testing de Jest/Playwright.

### Fase 7: Análisis de Código Muerto

Las comprobaciones de código muerto pueden incluir:

* Imports y exports sin usar.
* Funciones, clases, y métodos sin usar.
* Variables y tipos sin usar.
* Bloques de código inalcanzables.
* Archivos sin usar.
* Dependencias sin usar.

Herramientas opcionales:

```bash
npx knip --reporter json
```

Solo para proyectos Python:

```bash
deadcode . --dry
```

Verificar siempre los hallazgos de la herramienta antes de informar.

Comprobar falsos positivos:

* Imports dinámicos.
* Convenciones del framework.
* Componentes React usados por el enrutado.
* Decoradores.
* Re-exports para API pública.
* Scripts de CLI.
* Handlers serverless.
* Fixtures de test.
* Archivos generados.

No eliminar código salvo que el usuario pida explícitamente la limpieza.

### Fase 8: Informe Priorizado

Generar un informe con:

* Alcance.
* Evidencia revisada.
* Resumen ejecutivo.
* Hallazgos agrupados por severidad.
* Hallazgos archivo por archivo cuando sea útil.
* Hallazgos específicos de ecommerce.
* Hallazgos de seguridad/privacidad.
* Huecos de cobertura de tests.
* Deriva de documentación.
* Plan de acción recomendado.

## Niveles de Prioridad de Problemas

* **Crítico**: Vulnerabilidad de seguridad, exposición de datos sensibles, funcionalidad rota, problema destructivo de datos, violación clara de la spec.
* **Alta prioridad**: Bug probable de producción, comportamiento requerido faltante, hueco de validación serio, cuello de botella de rendimiento, diseño no mantenible.
* **Prioridad media**: Problema de calidad de código, cobertura de tests débil, desviación de buenas prácticas, preocupación de mantenibilidad.
* **Prioridad baja**: Estilo, nombrado, claridad menor, pequeña oportunidad de refactor.
* **Victoria rápida**: Menos de 30 minutos para corregir.

## Formato de Salida

Usar esta estructura:

```markdown
## Informe de Auditoría de Código

**Alcance**: <tarea / cambio / módulo / endpoint / repo completo>
**Modo**: Enfocada en tarea | Área específica | Exhaustiva
**Fuentes Revisadas**:
- <archivos, diffs, specs, tests, docs>

### Resumen Ejecutivo

<Breve resumen del resultado de la auditoría>

### Hallazgos

| Prioridad | Área | Archivo | Hallazgo | Evidencia | Acción Recomendada |
|----------|------|------|---------|----------|--------------------|
| Crítico / Alta / Media / Baja / Victoria Rápida | <área> | <archivo> | <hallazgo> | <evidencia> | <acción> |

### Comprobaciones de Reglas de Ecommerce

- Separación CandidatoProducto vs SenalInvestigacion: <Correcto | Falló | No aplica>
- Exposición de datos internos de proveedor: <Correcto | Falló | No aplica>
- ProductoTienda como unidad publicada: <Correcto | Falló | No aplica>
- Separación de estados: <Correcto | Falló | No aplica>
- Comportamiento de snapshot: <Correcto | Falló | No aplica>

### Revisión de Tests y Verificación

- Tests unitarios: <Pasaron | Faltantes | No aplica>
- Tests de integración/API: <Pasaron | Faltantes | No aplica>
- Verificación con curl: <Pasó | Faltante | No aplica>
- Verificación E2E: <Pasó | Faltante | No aplica>
- Actualizaciones de documentación: <Hechas | Faltantes | No aplica>

### Plan de Acción Recomendado

1. <Acción>
2. <Acción>
3. <Acción>

### Preguntas Abiertas

- <Pregunta, o "Ninguna">
```

## Recursos

Los documentos de referencia contienen metodologías detalladas opcionales:

* `references/audit-methodology.md`
* `references/dead-code-methodology.md`

Usarlos solo cuando el usuario solicite una auditoría exhaustiva o cuando el alcance de la auditoría actual requiera una metodología más profunda.

No cargar documentos de referencia por defecto para auditorías pequeñas enfocadas en tarea.

## Salvaguardas

* No requerir Jira, Sentry, GitHub, pull requests, ni MCPs externos para cada auditoría.
* Usar GitHub solo cuando el repositorio, rama, commit, PR, o comparación remota sea relevante.
* Usar Context7 solo cuando se necesite documentación oficial de una librería.
* No usar Sentry salvo que el proyecto esté desplegado, Sentry esté configurado, y el usuario pida revisión de errores en tiempo de ejecución.
* No usar Jira salvo que el usuario lo pida explícitamente.
* No inspeccionar todo el repositorio salvo que el usuario pida una auditoría exhaustiva.
* No ejecutar comandos que modifiquen estado salvo que se solicite explícitamente.
* No instalar nuevas dependencias salvo que se solicite explícitamente.
* No implementar correcciones salvo que el usuario lo pida después de la auditoría.
* No crear commits.
* No archivar cambios de OpenSpec.
* No cambiar la arquitectura del proyecto, el stack, el modelo de negocio, o el flujo de trabajo SDD.
* Mantener los hallazgos basados en evidencia.
* Evitar recomendaciones especulativas no vinculadas a código, specs, tests, o reglas de negocio documentadas.
* Mantener el uso de tokens proporcional al alcance de la auditoría.
