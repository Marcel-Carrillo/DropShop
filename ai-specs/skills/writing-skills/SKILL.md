---
name: writing-skills
description: Usar al crear, editar, revisar, o validar skills locales del proyecto para Claude Code, Cursor, OpenSpec, o automatización de flujo de trabajo de IA.
author: Marcel Carrillo
version: 1.0.0
---

# Skill writing-skills

Usar este skill al crear, editar, revisar, o validar skills locales para este proyecto.

Este proyecto usa skills locales para guiar a Claude Code, Cursor, OpenSpec, flujos de trabajo de GitHub, actualizaciones de documentación, auditorías, revisiones, y soporte de implementación.

Los skills deben ser precisos, acotados, conscientes del proyecto, seguros, y eficientes.

## Contexto del Proyecto

Este proyecto es un backend/dashboard interno que automatiza operaciones de tiendas de dropshipping detrás de una tienda Shopify.

El proyecto usa:

* Cursor
* Claude Code
* OpenSpec / Desarrollo Guiado por Especificaciones
* Git y GitHub
* Context7 opcional cuando está disponible en el entorno actual del agente
* Sin flujo de trabajo de Jira requerido
* Sin flujo de trabajo de Sentry requerido en la etapa actual

Stack técnico:

* Backend: Node.js, TypeScript, Express, Prisma, PostgreSQL
* Frontend: React, TypeScript, React Router, React Bootstrap, Axios (solo dashboard interno de admin)
* Testing: Jest, React Testing Library, Playwright, verificación de endpoints con curl/sandbox cuando aplica
* Arquitectura: orientada a pipelines/servicios (clientes de integración, servicios, repositorios); sin API pública de cara al cliente

Reglas de negocio importantes:

* `CandidatoProducto` y `SenalInvestigacion` son conceptos diferentes.
* Un `CandidatoProducto` puede generar uno o más registros de `SenalInvestigacion`.
* `ProductoTienda` es la unidad publicada.
* Los costes de proveedor y las credenciales de API (Shopify, Meta, TikTok, BigBuy, Claude) no deben exponerse a través de la API de admin ni del dashboard.
* Publicar en Shopify o activar gasto publicitario en vivo requiere una aprobación humana registrada.
* Los valores de estado de `CandidatoProducto`, `CampanaPublicitaria`, y `CreatividadAnuncio` no deben mezclarse.
* La primera versión prioriza las validaciones manuales de aprobación sobre la automatización prematura.

## Ubicación Canónica de Skills

Los skills canónicos viven en:

```text
ai-specs/skills/<nombre-del-skill>/SKILL.md
```

Pueden existir mirrors de cara al agente en:

```text
.claude/skills
.cursor/skills
```

`ai-specs/skills` es la fuente de verdad.

Usar `sync-agent-symlinks` después de añadir, eliminar, renombrar, o mover skills.

## ¿Qué Es un Skill?

Un skill es un documento de instrucciones reutilizable que enseña a un agente de IA cómo realizar una tarea recurrente de forma segura y consistente.

Los skills son:

* Guías de flujo de trabajo.
* Reglas de proceso.
* Instrucciones operativas específicas del proyecto.
* Patrones reutilizables.
* Salvaguardas de seguridad y verificación.
* Políticas de uso de herramientas.

Los skills no son:

* Notas puntuales.
* Resúmenes de chat aleatorios.
* Documentación larga del proyecto.
* Planes de implementación completos.
* Blocs de notas temporales.
* Un sustituto de los cambios de OpenSpec.

## Cuándo Crear o Editar un Skill

Crear o editar un skill cuando:

* El mismo flujo de trabajo se usará repetidamente.
* El agente necesita un comportamiento consistente entre sesiones.
* Un agente anterior cometió el mismo error más de una vez.
* Un flujo de trabajo necesita salvaguardas claras.
* Una herramienta debería usarse solo bajo condiciones específicas.
* Un proceso específico del proyecto debería preservarse.

No crear un skill cuando:

* La instrucción es puntual.
* El contenido pertenece a `docs/`.
* El cambio es puramente específico de una funcionalidad y pertenece a OpenSpec.
* Un script simple o una regla de validación lo aplicaría mejor.
* El usuario solo necesita un prompt temporal.

## Reglas de Nombrado de Skills

Los nombres de skill deben:

* Usar letras minúsculas, números, y guiones.
* Ser cortos y descriptivos.
* Describir la acción o el flujo de trabajo.
* Evitar espacios, guiones bajos, paréntesis, y caracteres especiales.

Buenos ejemplos:

```text
commit
update-docs
adversarial-review
code-auditing
using-git-worktrees
openspec-sync-specs
sync-agent-symlinks
```

Evitar:

```text
Commit Skill
skill_creation
my(skill)
general-helper
misc
```

## Estructura de Archivos Requerida

Cada skill debe seguir esta estructura:

```text
ai-specs/skills/<nombre-del-skill>/
  SKILL.md
```

Los archivos de soporte opcionales están permitidos solo cuando son útiles:

```text
ai-specs/skills/<nombre-del-skill>/
  SKILL.md
  references/
    <archivo-de-referencia>.md
  examples/
    <archivo-de-ejemplo>.md
  scripts/
    <archivo-de-script>
```

Usar archivos de soporte solo para:

* Referencias largas.
* Ejemplos reutilizables.
* Scripts.
* Documentación extensa que haría que `SKILL.md` fuera demasiado grande.

Mantener el `SKILL.md` principal enfocado.

## Frontmatter

Cada `SKILL.md` debe empezar con frontmatter YAML.

Campos requeridos:

```yaml
---
name: <nombre-del-skill>
description: Usar cuando <condición disparadora específica>
author: Marcel Carrillo
version: 1.0.0
---
```

Reglas:

* `name` debe coincidir con el nombre de la carpeta del skill.
* `description` debe explicar cuándo usar el skill.
* `description` debe empezar con `Usar cuando`.
* `description` no debe resumir todo el flujo de trabajo.
* `author` debe ser `Marcel Carrillo`.
* `version` debe usar numeración estilo semántico como `1.0.0`.

Ejemplo:

```yaml
---
name: update-docs
description: Usar cuando la documentación del proyecto deba actualizarse después de cambios de código, API, modelo de datos, OpenSpec, o flujo de trabajo.
author: Marcel Carrillo
version: 1.0.0
---
```

## Reglas de Descripción

La descripción es importante porque los agentes la usan para decidir si cargar el skill.

Buenas descripciones:

```yaml
description: Usar cuando la documentación del proyecto deba actualizarse después de cambios de código, API, modelo de datos, OpenSpec, o flujo de trabajo.
description: Usar al crear commits enfocados y pull requests de GitHub después de la verificación local.
description: Usar al revisar cambios implementados para alineación con la spec, seguridad, corrección de ecommerce, y preparación para release.
```

Malas descripciones:

```yaml
description: Este skill añade archivos a staging, escribe un commit, hace push, crea una PR, comprueba la verificación, e informa la URL.
description: Un skill útil para docs.
description: Ayudante general.
```

Por qué:

* Las descripciones deben disparar la carga.
* No deben reemplazar el cuerpo completo del skill.
* No deben fomentar atajos.

## Estructura Recomendada de SKILL.md

Usar esta estructura salvo que el skill claramente necesite algo distinto:

```markdown
# Skill <nombre-del-skill>

<Un párrafo breve explicando el propósito.>

## Contexto del Proyecto

<Incluir solo el contexto de proyecto relevante para este skill.>

## Cuándo Usarlo

<Disparadores y situaciones específicas.>

## Entradas

<Argumentos, archivos, o contexto que el skill espera.>

## Carga Selectiva de Contexto

<Qué archivos leer y cuándo.>

## Flujo de Trabajo

<Pasos a seguir.>

## Formato de Salida

<Formato esperado de la respuesta final o informe.>

## Herramientas Externas

<Qué herramientas están permitidas, son opcionales, prohibidas, o condicionales.>

## Salvaguardas

<Qué no debe hacer el agente.>
```

## Carga Selectiva de Contexto

Todo skill debe evitar cargar todo el repositorio.

Preferir contexto específico de la tarea.

### Contexto de skill relacionado con backend

Usar solo cuando el backend sea relevante:

```text
docs/base-standards.md
docs/backend-standards.md
docs/data-model.md
docs/api-spec.yml
docs/openspec-tasks-mandatory-steps.md
```

### Contexto de skill relacionado con frontend

Usar solo cuando el frontend sea relevante:

```text
docs/base-standards.md
docs/frontend-standards.md
docs/api-spec.yml
docs/openspec-tasks-mandatory-steps.md
```

### Contexto de skill relacionado con documentación

Usar solo cuando la documentación sea relevante:

```text
docs/base-standards.md
docs/documentation-standards.md
```

### Contexto de skill relacionado con OpenSpec

Usar solo cuando OpenSpec sea relevante:

```text
openspec/config.yaml
docs/openspec-tasks-mandatory-steps.md
openspec/changes/<nombre-del-cambio>/
openspec/specs/
```

### Contexto de skill relacionado con GitHub / Git

Usar solo cuando Git, ramas, commits, o PRs sean relevantes:

```text
ai-specs/skills/commit/SKILL.md
ai-specs/skills/using-git-worktrees/SKILL.md
```

No instruir a los agentes a leer todo el repositorio salvo que el usuario solicite explícitamente una auditoría completa o una migración completa.

## Política de Herramientas Externas

Los skills deben ser explícitos sobre las herramientas externas.

### GitHub

Permitido cuando:

* Las ramas son relevantes.
* Los commits son relevantes.
* Las Pull Requests son relevantes.
* El estado del repositorio remoto es relevante.

Preferir Git y GitHub CLI cuando estén disponibles.

No requerir GitHub MCP salvo que esté explícitamente configurado y solicitado.

### Context7

Permitido solo cuando:

* Está disponible en el entorno actual del agente.
* Se necesita documentación oficial y actualizada.
* La documentación local del proyecto es insuficiente.

No asumir que Context7 configurado en Cursor está disponible en Claude Code.

### Jira

No incluir Jira salvo que el usuario lo pida explícitamente.

### Sentry

No incluir Sentry salvo que:

* El proyecto esté desplegado.
* Sentry esté configurado.
* El usuario pida explícitamente revisión de errores en tiempo de ejecución.

### Browser MCP / Playwright MCP

Permitido solo cuando:

* Se necesite demostrar o verificar comportamiento de frontend.
* El MCP esté disponible en el entorno actual.
* La tarea se beneficie de la automatización de navegador.

No requerir browser MCP para skills generales.

## Salvaguardas Específicas del Proyecto

Los skills deben proteger estas decisiones del proyecto:

* No cambiar el stack aprobado sin aprobación explícita del usuario.
* No introducir nuevas dependencias sin aprobación explícita del usuario.
* No reemplazar el flujo de trabajo de OpenSpec sin aprobación explícita del usuario.
* No requerir Jira.
* No requerir Sentry.
* No asumir que los MCPs de Cursor están disponibles en Claude Code.
* No exponer costes de proveedor ni credenciales de API a través de la API de admin ni del dashboard.
* No mezclar `CandidatoProducto` y `SenalInvestigacion`.
* No tratar `Product` como la unidad publicada cuando el comportamiento pertenece a `ProductoTienda`.
* No mezclar los valores de estado de `CandidatoProducto`, `CampanaPublicitaria`, y `CreatividadAnuncio`.
* No automatizar el cumplimiento de proveedor prematuramente en la primera versión.

## Estilo de Escritura

Usar:

* Encabezados claros.
* Párrafos cortos.
* Salvaguardas concretas.
* Acciones permitidas/prohibidas explícitas.
* Español para los artefactos técnicos.
* Español también en las respuestas de chat al hablar con el usuario.

Evitar:

* Secciones largas de teoría.
* Ejemplos irrelevantes para el proyecto.
* Referencias a proveedores externos salvo que sea necesario.
* Instrucciones excesivamente amplias.
* Suposiciones ocultas.
* Frases ambiguas como "manejar apropiadamente" o "usar buenas prácticas" sin especificar.

## Testing de Skills

El testing de skills debe ser proporcional.

Para ediciones locales pequeñas:

* Comprobar el frontmatter.
* Comprobar los disparadores.
* Comprobar el alcance.
* Comprobar las salvaguardas.
* Comprobar la política de herramientas.
* Comprobar que no entra en conflicto con los estándares del proyecto.

Para skills críticos para el flujo de trabajo:

* Testear con uno o más escenarios realistas.
* Confirmar que el skill prevendría modos de fallo conocidos.
* Confirmar que no fomenta la sobrelectura de contexto.
* Confirmar que no requiere herramientas no disponibles.
* Confirmar que respeta las salvaguardas del proyecto.

Para skills de alto riesgo como `commit`, `adversarial-review`, `code-auditing`, o `show-spec-working`:

* Incluir comportamiento de dry-run cuando sea relevante.
* Incluir comprobaciones de seguridad.
* Incluir valores por defecto explícitamente no destructivos.
* Incluir un formato de informe claro.
* Incluir limitaciones de herramientas externas.

No imponer un testing pesado con subagentes para cada pequeña edición local salvo que el usuario pida validación estricta.

## Modos Comunes de Fallo de Skills

| Modo de Fallo                                   | Corrección                             |
| ---------------------------------------------- | -------------------------------------- |
| El skill requiere Jira por defecto                 | Hacer Jira opcional y solo explícito   |
| El skill asume que Sentry existe                    | Hacer Sentry opcional y solo futuro   |
| El skill asume que los MCPs de Cursor existen en Claude Code | Añadir salvaguarda de MCP específica del entorno |
| El skill lee todo el repositorio               | Añadir carga selectiva de contexto        |
| El skill cambia archivos cuando solo debería revisar | Añadir salvaguarda de no-modificación        |
| El skill commitea automáticamente                    | Requerir flujo de trabajo de commit explícito   |
| El skill inicia servicios automáticamente            | Requerir aprobación del usuario                |
| El skill expone datos de proveedor                  | Añadir regla de seguridad de datos ecommerce         |
| El skill mezcla los conceptos CandidatoProducto y CampanaPublicitaria       | Añadir regla de consistencia de dominio            |
| El skill tiene una salida vaga                         | Añadir formato de salida explícito             |

## Lista de Verificación de Revisión de Skill

Antes de aceptar un skill, verificar:

* [ ] El frontmatter es YAML válido.
* [ ] `name` coincide con el nombre de la carpeta.
* [ ] `description` empieza con `Usar cuando`.
* [ ] `author` es `Marcel Carrillo`.
* [ ] El skill tiene un propósito claro.
* [ ] El skill define cuándo usarlo.
* [ ] El skill define cuándo no usarlo si es relevante.
* [ ] El skill usa carga selectiva de contexto.
* [ ] El skill tiene reglas explícitas de herramientas externas.
* [ ] El skill no requiere Jira.
* [ ] El skill no requiere Sentry.
* [ ] El skill no asume que los MCPs de Cursor están disponibles en Claude Code.
* [ ] El skill no introduce nuevas decisiones de stack.
* [ ] El skill protege las reglas de negocio de ecommerce cuando es relevante.
* [ ] El skill tiene salvaguardas.
* [ ] El skill tiene un formato de salida cuando es útil.
* [ ] El skill no lee ni modifica áreas no relacionadas.
* [ ] El skill no crea commits salvo que sea el skill `commit` o lo indique explícitamente.
* [ ] El skill no es más largo de lo necesario.

## Archivos de Soporte

Usar archivos de soporte cuando el `SKILL.md` principal se volvería demasiado grande.

Carpetas recomendadas:

```text
references/
examples/
scripts/
```

Reglas:

* Los archivos de soporte deben ser relevantes para el skill.
* No forzar la carga de archivos de soporte salvo que sea necesario.
* Evitar referencias `@` que cargan automáticamente archivos grandes.
* Preferir referencias relativas simples como `references/audit-methodology.md`.
* Mantener los ejemplos relevantes para el proyecto.

## Actualizar Skills Existentes

Al editar un skill existente:

1. Preservar el propósito original salvo que el usuario pida cambiarlo.
2. Eliminar referencias obsoletas.
3. Añadir contexto de proyecto solo donde sea útil.
4. Añadir carga selectiva de contexto.
5. Añadir política de herramientas externas.
6. Añadir salvaguardas.
7. Mantener el skill enfocado.
8. Validar el frontmatter.
9. Comprobar si se necesita `sync-agent-symlinks` después.
10. Resumir qué cambió.

## Crear un Nuevo Skill

Al crear un nuevo skill:

1. Definir el disparador.
2. Elegir un nombre de skill claro.
3. Crear la carpeta bajo `ai-specs/skills/<nombre-del-skill>/`.
4. Crear `SKILL.md`.
5. Añadir frontmatter válido.
6. Añadir flujo de trabajo consciente del proyecto.
7. Añadir salvaguardas.
8. Añadir formato de salida cuando sea útil.
9. Añadir archivos de soporte solo si es necesario.
10. Ejecutar `sync-agent-symlinks` si `.claude/skills` o `.cursor/skills` reflejan skills canónicos.

## Formato de Salida

Cuando este skill se use para revisar o crear un skill, devolver:

```markdown
## Resumen de Revisión de Skill

**Skill**: `<nombre-del-skill>`
**Acción**: Creado | Actualizado | Revisado

### Cambios

- <cambio>
- <cambio>

### Validación

- Frontmatter: Correcto | Falló
- Alcance: Correcto | Falló
- Carga selectiva de contexto: Correcta | Falló
- Política de herramientas externas: Correcta | Falló
- Salvaguardas del proyecto: Correctas | Fallaron

### Seguimiento

- <próxima acción o "Ninguna">
```

## Salvaguardas

* No requerir Jira.
* No requerir Sentry.
* No asumir que los MCPs de Cursor están disponibles en Claude Code.
* No requerir Context7 para la escritura local de skills.
* No requerir GitHub salvo que el skill involucre ramas, commits, PRs, o estado de repositorio remoto.
* No forzar la carga de archivos de soporte grandes.
* No usar referencias `@` para archivos grandes.
* No crear varios skills no relacionados en una sola operación salvo que el usuario lo pida explícitamente.
* No sobreajustar skills a tareas puntuales.
* No eliminar reglas de seguridad existentes salvo que se reemplacen por otras más claras.
* No introducir nuevas tecnologías o flujos de trabajo sin aprobación del usuario.
* Mantener los skills lo suficientemente cortos para ser útiles.
