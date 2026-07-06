---

name: meta-prompt
description: Reescribir prompts usando buenas prácticas de prompt-engineering para obtener resultados precisos, acotados, y conscientes del proyecto en el flujo de trabajo local de OpenSpec SDD.
author: Marcel Carrillo
version: 1.0.0
--------------

# Skill meta-prompt

Usar este skill cuando el usuario quiera mejorar, reescribir, estructurar, o clarificar un prompt antes de dárselo a un asistente de IA de código como Claude Code, Cursor, ChatGPT, Codex, o Gemini.

Este skill transforma prompts en bruto en prompts precisos, acotados, y accionables.

No ejecuta el prompt.

Solo lo reescribe.

## Contexto del Proyecto

Este proyecto es DropShop, un backend/dashboard interno que automatiza operaciones de tiendas de dropshipping detrás de una tienda Shopify.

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

## Cuándo Usarlo

Usar este skill cuando el usuario pida:

* Un prompt mejor.
* Un prompt para Claude Code.
* Un prompt para Cursor.
* Un prompt para ChatGPT.
* Un prompt para Codex o Gemini.
* Un prompt para crear un cambio de OpenSpec.
* Un prompt para implementar una funcionalidad.
* Un prompt para revisar código.
* Un prompt para depurar.
* Un prompt para actualizar documentación.
* Un prompt para pedirle a un agente/subagente que realice una tarea específica.

Ejemplos de solicitudes del usuario:

```text
Mejora este prompt.
Haz este prompt mejor para Claude Code.
Reescribe esto para Cursor.
Crea un prompt para implementar la gestión del catálogo de productos.
Haz este prompt más preciso.
Adapta este prompt a OpenSpec.
```

## Entrada

El usuario proporciona un prompt original.

Si se proporciona `$ARGUMENTS`, usarlo como el prompt original.

Si no se proporciona ningún prompt, pedir al usuario que pegue el prompt.

No inventar una tarea.

No ejecutar la tarea descrita en el prompt.

## Objetivo

Reescribir el prompt original para que sea:

* Preciso.
* Acotado.
* Accionable.
* Consciente del proyecto.
* Consciente de la herramienta.
* Seguro.
* Testeable.
* Eficiente en el uso de contexto.
* Claro sobre qué no debe cambiarse.

El prompt reescrito debe preservar la intención original del usuario.

No añadir requisitos no relacionados.

No introducir nuevas tecnologías, librerías, arquitectura, o flujos de trabajo salvo que el prompt original los pida o el usuario lo apruebe explícitamente.

## Idioma de Salida

Usar español para el prompt reescrito.

Usar español también para las notas explicativas breves al usuario fuera del prompt reescrito.

Los artefactos técnicos deben estar en español.

## Estructura del Prompt

Al reescribir el prompt, usar esta estructura salvo que otro formato sea claramente mejor:

```markdown
# Rol

<Definir el rol que el asistente debe adoptar.>

# Objetivo

<Explicar exactamente qué se debe lograr.>

# Contexto del Proyecto

<Incluir solo el contexto de proyecto relevante.>

# Alcance

<Definir qué está incluido.>

# Fuera de Alcance

<Definir qué no debe tocarse.>

# Contexto Requerido

<Listar los archivos o carpetas específicos que deben leerse.>

# Restricciones

<Listar restricciones técnicas, arquitectónicas, de negocio, de seguridad, y de flujo de trabajo.>

# Salida Esperada

<Definir el formato de respuesta final o entregable.>

# Verificación

<Definir cómo debe comprobarse el resultado.>

# Salvaguardas

<Definir qué no debe hacer el asistente.>
```

## Carga Selectiva de Contexto

Los prompts deben fomentar la carga selectiva de contexto.

No decirle al asistente que lea todo el repositorio salvo que el usuario pida explícitamente una auditoría completa o una migración completa.

Usar contexto específico de la tarea.

### Contexto de prompt de backend

Usar solo cuando el backend sea relevante:

```text
docs/base-standards.md
docs/backend-standards.md
docs/data-model.md
docs/api-spec.yml
docs/openspec-tasks-mandatory-steps.md
ai-specs/agents/backend-developer.md
```

### Contexto de prompt de frontend

Usar solo cuando el frontend sea relevante:

```text
docs/base-standards.md
docs/frontend-standards.md
docs/api-spec.yml
docs/openspec-tasks-mandatory-steps.md
ai-specs/agents/frontend-developer.md
```

### Contexto de prompt de producto / OpenSpec

Usar solo cuando la definición de producto o el refinamiento de spec sean relevantes:

```text
docs/base-standards.md
docs/data-model.md
docs/api-spec.yml
openspec/config.yaml
docs/openspec-tasks-mandatory-steps.md
ai-specs/agents/growth-strategy-analyst.md
```

### Contexto de prompt de documentación

Usar solo cuando la documentación sea relevante:

```text
docs/base-standards.md
docs/documentation-standards.md
```

### Contexto de prompt de Git / commit / PR

Usar solo cuando GitHub, ramas, commits, o PRs sean relevantes:

```text
ai-specs/skills/commit/SKILL.md
ai-specs/skills/using-git-worktrees/SKILL.md
```

## Tipos de Prompt

### 1. Prompt de cambio de OpenSpec

Usar cuando el usuario quiera crear o refinar una spec antes de la implementación.

El prompt debe incluir:

* Nombre del cambio.
* Objetivo de negocio.
* Actores.
* Requisitos funcionales.
* Criterios de aceptación.
* Casos límite.
* Impacto en la API.
* Impacto en el modelo de datos.
* Impacto en frontend.
* Impacto en backend.
* Requisitos de testing.
* Impacto en documentación.
* No-objetivos.
* Preguntas abiertas.

Debe indicar explícitamente:

```text
No implementar código todavía.
No crear commits.
No usar Jira.
Mantener el cambio enfocado.
Usar artefactos de OpenSpec.
```

### 2. Prompt de implementación

Usar cuando el usuario quiera cambios de código.

El prompt debe incluir:

* Cambio de OpenSpec a implementar.
* Alcance exacto.
* Archivos a inspeccionar.
* Archivos que probablemente se modificarán.
* Reglas de negocio.
* Requisitos de testing.
* Requisitos de actualización de documentación.
* Pasos de verificación.

Debe indicar explícitamente:

```text
No cambiar el stack aprobado.
No introducir nuevas dependencias sin aprobación.
No exponer datos internos de proveedor.
No saltarse los tests.
No commitear salvo que se solicite explícitamente.
```

### 3. Prompt de depuración

Usar cuando el usuario quiera diagnosticar un error.

El prompt debe incluir:

* Mensaje de error.
* Comportamiento actual.
* Comportamiento esperado.
* Archivos/logs relevantes.
* Pasos de reproducción.
* Qué se ha intentado ya.
* Restricciones.
* Salida deseada.

Debe pedir explícitamente:

* Análisis de causa raíz.
* Corrección mínima.
* Pasos de verificación.
* Riesgos o efectos secundarios.

### 4. Prompt de revisión de código

Usar cuando el usuario quiera revisión o auditoría.

El prompt debe incluir:

* Alcance de la revisión.
* Rama o archivos relevantes.
* Estándares a aplicar.
* Reglas de negocio a verificar.
* Comprobaciones de seguridad.
* Comprobaciones de testing.
* Comprobaciones de documentación.
* Formato de salida con niveles de severidad.

Debe indicar explícitamente:

```text
No modificar archivos.
No crear commits.
No usar Jira ni Sentry salvo que se solicite explícitamente.
Usar GitHub solo si la rama, PR, o comparación remota es relevante.
Usar Context7 solo si está disponible y se necesita documentación oficial.
```

### 5. Prompt de documentación

Usar cuando el usuario quiera actualizar la documentación.

El prompt debe incluir:

* Documentos a inspeccionar.
* Documentos a actualizar.
* Resumen del cambio.
* Funcionalidad/spec relacionada.
* Impacto en API/modelo de datos.
* Comprobaciones de consistencia requeridas.

Debe indicar explícitamente:

```text
Usar español para la documentación.
No reescribir secciones no relacionadas.
Mantener los cambios mínimos y precisos.
```

### 6. Prompt de GitHub / commit

Usar cuando el usuario quiera commits o PRs.

El prompt debe incluir:

* Rama.
* Alcance.
* Archivos a incluir.
* Archivos a excluir.
* Estilo de commit.
* Expectativas de título/cuerpo de PR.
* Estado de verificación.

Debe indicar explícitamente:

```text
No commitear secretos.
No incluir archivos .env.
No hacer force push.
Verificar que el remoto apunte a Marcel-Carrillo/ProyectosIA antes de hacer push.
```

## Herramientas Externas

Los prompts generados pueden mencionar herramientas externas solo cuando sea relevante.

* GitHub: permitido cuando el estado de rama, commit, PR, o repositorio remoto sea relevante.
* Context7: permitido solo cuando esté disponible en el entorno actual del agente y se necesite documentación oficial y actualizada.
* Jira: no incluir salvo que el usuario lo pida explícitamente.
* Sentry: no incluir salvo que el proyecto esté desplegado, Sentry esté configurado, y el usuario pida explícitamente revisión de errores en tiempo de ejecución.
* Browser MCP / Playwright MCP: incluir solo cuando la demostración de frontend o la verificación E2E sea relevante y esté disponible.

No asumir que los MCPs configurados en Cursor están disponibles en Claude Code.

## Reglas de Reescritura

Al reescribir un prompt:

1. Preservar el objetivo original del usuario.
2. Eliminar la ambigüedad.
3. Añadir el contexto de proyecto relevante.
4. Añadir alcance y no-objetivos explícitos.
5. Añadir restricciones relevantes.
6. Añadir el formato de salida esperado.
7. Añadir requisitos de verificación.
8. Añadir salvaguardas.
9. Mantenerlo lo suficientemente conciso para ser usable.
10. Evitar sobrecargar el prompt con docs o herramientas no relacionadas.

## Formato de Salida

Devolver:

````markdown
## Prompt Mejorado

```text
<prompt reescrito>
````

## Notas

* <Nota breve sobre qué se clarificó o acotó>
* <Cualquier suposición hecha>

````

Si no se hizo ninguna suposición, escribir:

```text
No se añadieron suposiciones.
````

## Salvaguardas

* No ejecutar el prompt reescrito.
* No editar archivos.
* No ejecutar comandos.
* No crear specs.
* No implementar código.
* No crear commits.
* No añadir Jira salvo que se solicite explícitamente.
* No añadir Sentry salvo que se solicite explícitamente.
* No añadir nuevas tecnologías o dependencias salvo que se solicite explícitamente.
* No ampliar la solicitud del usuario.
* No decirle al asistente que lea todo el repositorio salvo que el usuario haya solicitado explícitamente una tarea de repositorio completo.
* No asumir que los MCPs de Cursor están disponibles en Claude Code.
* Mantener los prompts generados alineados con los estándares actuales del proyecto.
* Mantener la salida técnica en español.

# Prompt original

$ARGUMENTS
