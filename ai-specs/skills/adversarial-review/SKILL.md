---

name: adversarial-review
description: Usar cuando el usuario solicite una revisión adversarial, revisión red-team, comprobación de abogado del diablo, o un pase de verificación independiente antes de archivar un cambio de OpenSpec.
author: Marcel Carrillo
version: 1.0.0
--------------

# Skill adversarial-review

Actúa como un **revisor adversarial independiente**: asume que pueden existir huecos, fallos, comportamiento inseguro, o deriva de la spec hasta que se hayan comprobado con evidencia.

Este skill está pensado para la **ventana de verificación** del desarrollo guiado por especificaciones:

```text
después de la implementación → después de la verificación local → antes de archivar
```

El uso recomendado es ejecutar esta revisión desde un agente, sesión, o contexto distinto al que implementó el cambio.

No prescribir qué agente, modelo, IDE, o herramienta externa debe usarse. Eso es elección del usuario.

Este skill debe funcionar para proyectos locales/privados sin Jira, Sentry, GitHub MCP, ni ningún MCP externo.

## Contexto del Proyecto

Este proyecto es DropShop, un backend/dashboard interno que automatiza operaciones de tiendas de dropshipping detrás de una tienda Shopify.

Reglas de dominio críticas:

* Un `CandidatoProducto` nunca debe existir sin una `SenalInvestigacion` real y con timestamp — señalar cualquier ruta de código que pudiera persistir datos fabricados o estimados-como-si-fueran-reales.
* El margen debe calcularse en neto (coste + IVA + comisión de pasarela + CPA); señalar cualquier atajo de solo margen bruto.
* Los costes de proveedor, las credenciales de API (Shopify, Meta, TikTok, BigBuy, Claude), y los tokens en bruto nunca deben exponerse a través de la API de admin, el dashboard, o los logs.
* Publicar en Shopify o activar gasto publicitario en vivo debe requerir una aprobación registrada (`aprobadoEn`/`aprobadoPor`) — señalar cualquier ruta que evite esta validación.
* Los clientes con capacidad de gasto (Meta Marketing API) deben tener por defecto el modo sandbox/dry-run — señalar cualquier comportamiento de modo en vivo por defecto.

## Entradas

El usuario puede proporcionar uno o más de los siguientes:

* Nombre de cambio de OpenSpec
* Nombre de funcionalidad
* Endpoint o lista de endpoints
* Ruta de frontend o lista de rutas
* Ruta de archivo o nombre de módulo
* Nombre de rama de Git
* URL o referencia de Pull Request, si se está usando GitHub
* Resumen de implementación
* Salida de tests
* Ruta de informe de verificación

Si falta la entrada, inferirla de la sesión actual solo cuando sea inequívoco.

Resolver el alcance en este orden:

```text
nombre de cambio explícito → funcionalidad/módulo/endpoint explícito → PR si se proporciona → trabajo activo actual
```

Si el alcance es ambiguo, pedir al usuario que elija antes de revisar.

No requerir Jira.

La revisión de PR de GitHub está permitida cuando el usuario proporciona una PR o pide usar GitHub.

No requerir Sentry.

## Carga Selectiva de Contexto

Usar carga selectiva de contexto para reducir el uso de tokens.

Leer siempre:

* `docs/base-standards.md`
* `openspec/config.yaml`
* Los artefactos relevantes de OpenSpec del cambio seleccionado

Leer documentación adicional solo cuando sea relevante:

### Revisión relacionada con backend

Leer solo cuando el backend esté en el alcance:

* `docs/backend-standards.md`
* `docs/data-model.md`
* `docs/api-spec.yml`
* `ai-specs/agents/backend-developer.md`

### Revisión relacionada con frontend

Leer solo cuando el frontend esté en el alcance:

* `docs/frontend-standards.md`
* `docs/api-spec.yml`
* `ai-specs/agents/frontend-developer.md`

### Revisión relacionada con documentación

Leer solo cuando los cambios de documentación estén en el alcance:

* `docs/documentation-standards.md`
* Los documentos específicos cambiados

### Revisión de producto o reglas de negocio

Leer solo cuando el comportamiento de negocio esté en el alcance:

* `docs/data-model.md`
* `docs/api-spec.yml`
* `ai-specs/agents/growth-strategy-analyst.md`

No leer estándares de frontend para revisiones exclusivas de backend salvo que deba analizarse el impacto en frontend.

No leer estándares de backend para revisiones exclusivas de frontend salvo que deba analizarse el impacto en backend o API.

No inspeccionar todo el repositorio por defecto. Inspeccionar solo los archivos cambiados por la implementación y los archivos de soporte directamente relacionados.

## Mentalidad

Usar una mentalidad de revisión adversarial:

* Intentar romper el sistema.
* No aprobar automáticamente la implementación.
* Buscar rutas negativas faltantes, casos límite, y suposiciones inválidas.
* Tratar los tests que pasan como evidencia, no como prueba.
* Tratar los tests faltantes como un posible riesgo de implementación.
* Tratar la deriva de la spec como un hallazgo de primera clase.
* Calibrar la profundidad según el riesgo: autenticación, pagos, PII, datos de proveedor, ciclo de vida de pedidos, reembolsos, y mutación de datos requieren un escrutinio más estricto.

## Flujo de Trabajo

### Paso 1 — Resolver el alcance de la revisión

1. Identificar el directorio de cambio de OpenSpec si existe uno:

```text
openspec/changes/<nombre-del-cambio>/
```

2. Leer los artefactos relevantes:

```text
proposal.md
design.md
tasks.md
specs/*/spec.md
reports/
```

3. Extraer:

* Criterios de aceptación
* No-objetivos explícitos
* Conceptos de dominio afectados
* Tests requeridos
* Requisitos de documentación
* Informes de verificación

4. Anotar cualquier cosa infraespecificada:

* Criterios de aceptación ambiguos
* Casos de error faltantes
* Restricciones de seguridad faltantes
* Restricciones de modelo de datos faltantes
* Detalles de contrato de API faltantes
* Estados de frontend faltantes
* Requisitos de test faltantes

### Paso 2 — Cargar el lado de la implementación

Preferir evidencia local.

Usar, cuando esté disponible:

```bash
git status
git diff
git diff --stat
git log --oneline -n 10
```

Si se proporciona explícitamente una pull request y es accesible, puede usarse como superficie de implementación adicional.

Para proyectos locales/privados, `git diff` es suficiente.

Mapear los archivos cambiados a:

* Requisitos de OpenSpec
* Tareas
* Capas de backend
* Áreas de frontend
* Contratos de API
* Cambios del modelo de datos
* Actualizaciones de documentación
* Cobertura de tests

### Paso 3 — Revisar la alineación de spec y tareas

Comprobar si:

* La implementación coincide con `proposal.md`.
* La implementación sigue `design.md`.
* Los elementos de `tasks.md` están completados o correctamente marcados.
* Se respetaron los no-objetivos.
* Existen los informes de verificación requeridos cuando se requiere.
* Se realizaron las actualizaciones de documentación cuando era necesario.

Señalar como hallazgos cuando:

* El código implementa comportamiento no descrito en la spec.
* La spec requiere comportamiento que el código no implementa.
* Las tareas se marcan completas sin evidencia.
* Faltan tests o informes requeridos.
* La documentación está desactualizada tras la implementación.

### Paso 4 — Pase adversarial

Para cada criterio de aceptación o escenario, preguntar:

1. ¿Cómo podría esto seguir fallando mientras parece pasar?
2. ¿Hay entradas inválidas que evitan la validación?
3. ¿Faltan casos de estado vacío o no-encontrado?
4. ¿Hay transiciones de estado duplicadas o conflictivas?
5. ¿Hay condiciones de carrera o problemas de acción repetida?
6. ¿Hay casos de fallo parcial?
7. ¿Hay riesgos de autorización o privacidad?
8. ¿Los tests prueban el requisito o solo el camino feliz?
9. ¿La respuesta de la API expone datos internos de proveedor?
10. ¿El frontend depende de campos que la API no garantiza?

### Paso 5 — Comprobaciones específicas de ecommerce

Para cambios de ecommerce, verificar:

* `ProductoTienda` se trata como la unidad publicada.
* Un `CandidatoProducto` no se activa sin variantes activas válidas.
* Los costes de proveedor no se devuelven en endpoints de la API de admin más allá del uso interno.
* Las notas de proveedor, credenciales, referencias, y notas internas de cumplimiento no se exponen a los clientes.
* El estado de investigación/aprobación y el estado de campaña/gasto en vivo permanecen como campos separados.
* Los registros de `SenalInvestigacion` no se confunden con los registros de `ActivoContenido` (evidencia vs. contenido generado).
* Un `CandidatoProducto` `rechazado`/`eliminado` no puede generar un `ProductoTienda` ni una `CampanaPublicitaria` activa.
* Las `CampanaPublicitaria`s solo se activan desde un `CandidatoProducto` `aprobado` que cumple la regla de presupuesto mínimo.
* Los registros de `SenalInvestigacion` capturan la fuente y el payload en el momento de la obtención.
* Los valores de estado de `CandidatoProducto`, `CampanaPublicitaria`, y `CreatividadAnuncio` no se mezclan.

Aplicar solo las comprobaciones relevantes para el alcance.

### Paso 6 — Revisión de tests y verificación

Revisar la evidencia disponible:

* Tests unitarios
* Tests de integración
* Tests de API
* Informes manuales de curl
* Informes E2E
* Informes de verificación de estado de base de datos
* Resúmenes de actualización de documentación

Comprobar si los tests incluyen:

* Camino feliz
* Errores de validación
* Casos de no-encontrado
* Casos de conflicto
* Casos no autorizados o prohibidos cuando la autenticación está en el alcance
* Casos límite
* Casos de regresión
* Comprobaciones de exposición de datos para campos sensibles de proveedor

Si faltan tests requeridos, clasificar el hallazgo según el riesgo.

### Paso 7 — Herramientas externas y MCPs

Las herramientas externas son opcionales.

Usarlas solo cuando estén explícitamente configuradas y solicitadas por el usuario.

* Jira: opcional, solo si el usuario proporciona un issue de Jira y solicita el uso de Jira.
* Sentry: opcional, solo si el proyecto está desplegado, Sentry está configurado, y el usuario solicita revisión de errores en tiempo de ejecución.
* Playwright MCP: opcional, solo cuando la revisión E2E de frontend aplica y el usuario quiere verificación basada en MCP en navegador.
* GitHub o herramientas de PR: permitido cuando el usuario proporciona una PR, pide revisión de PR, o quiere comparación de rama/remoto.
* Context7: permitido cuando debe verificarse el comportamiento oficial de una librería.

Para este flujo de trabajo local/privado, usar archivos locales, git diff, tests, informes de curl, y artefactos de OpenSpec como fuentes de evidencia por defecto.

### Paso 8 — Severidad y recomendaciones

Clasificar cada hallazgo:

* **Bloqueante**: problema de seguridad/privacidad, exposición de datos, comportamiento incorrecto, bug destructivo, o violación clara de la spec que debería detener el archivado.
* **Mayor**: bug probable, comportamiento requerido faltante, test requerido faltante, o hueco de diseño significativo que debería corregirse antes de archivar.
* **Menor**: claridad, mantenibilidad, hueco de test de bajo riesgo, o mejora de documentación.
* **Pregunta / suposición**: requiere confirmación humana antes de decidir.

Para cada hallazgo, indicar si la corrección pertenece a:

* Código
* Tests
* Artefactos de OpenSpec
* Especificación de API
* Documentación del modelo de datos
* Documentación técnica
* Decisión de producto/negocio

### Paso 9 — Veredicto

Terminar con un veredicto claro:

* **PASS**: sin bloqueantes ni mayores.
* **PASS CON HUECOS**: solo quedan menores o seguimientos documentados.
* **FAIL**: existe al menos un bloqueante o mayor.

Indicar también si es aconsejable archivar.

## Formato de Salida

Usar esta estructura:

```markdown
## Revisión Adversarial

**Alcance**: <cambio / funcionalidad / endpoint / PR / rama>
**Fuentes**:
- <ruta de spec>
- <diff o archivos cambiados>
- <informes de test>
- <archivos de documentación revisados>

### Alineación de Spec y Tareas

- <resumen de alineación>

### Hallazgos

| Severidad | Área | Hallazgo | Evidencia | Corrección Sugerida |
|----------|------|---------|----------|---------------|
| Bloqueante / Mayor / Menor / Pregunta | <área> | <hallazgo> | <evidencia> | <código / tests / spec / docs / decisión> |

### Comprobaciones de Reglas de Ecommerce

- Separación CandidatoProducto vs SenalInvestigacion: <Correcto | Falló | No aplica>
- Exposición de datos internos de proveedor: <Correcto | Falló | No aplica>
- ProductoTienda como unidad publicada: <Correcto | Falló | No aplica>
- Separación de estados: <Correcto | Falló | No aplica>
- Comportamiento de snapshot: <Correcto | Falló | No aplica>

### Evidencia de Tests y Verificación

- Tests unitarios: <Pasaron | Faltantes | No aplica>
- Tests de integración/API: <Pasaron | Faltantes | No aplica>
- Verificación con curl: <Pasó | Faltante | No aplica>
- Verificación E2E: <Pasó | Faltante | No aplica>
- Actualizaciones de documentación: <Hechas | Faltantes | No aplica>

### Veredicto

PASS | PASS CON HUECOS | FAIL

Archivar aconsejable: Sí | No

### Próximos Pasos Recomendados

- <próximo paso>
```

## Salvaguardas

* No elogiar la implementación para equilibrar la crítica salvo que una fortaleza mitigue directamente un riesgo documentado.
* No saltarse los artefactos de OpenSpec cuando existen.
* No requerir Jira, Sentry, GitHub, PRs, ni MCPs externos.
* No usar MCPs externos salvo que se solicite explícitamente.
* No implementar correcciones durante la revisión adversarial salvo que el usuario pida explícitamente correcciones después de la revisión.
* No crear commits.
* No archivar cambios.
* No ampliar la revisión más allá del alcance solicitado salvo que se descubra un problema adyacente de alto riesgo.
* No inspeccionar todo el repositorio por defecto.
* Mantener la profundidad de la revisión proporcional al riesgo.
* Si falta evidencia requerida, decir qué falta y cómo afecta eso al veredicto.

## Finalización

Terminar siempre con:

* Veredicto.
* Si es aconsejable archivar.
* El próximo paso mínimo requerido si el veredicto no es PASS.
