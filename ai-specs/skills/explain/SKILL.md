---

name: explain
description: Enseñar los conceptos subyacentes con modelos mentales claros para cerrar las brechas de conocimiento detrás de las preguntas del usuario, usando explicaciones conscientes del proyecto y eficientes en tokens.
author: Marcel Carrillo
version: 1.0.0
--------------

# Skill explain

Usar este skill cuando el usuario quiera entender un concepto, herramienta, flujo de trabajo, error, decisión de arquitectura, o mecanismo técnico detrás de una pregunta.

Este skill es para **aprendizaje y claridad conceptual**, no para implementación.

Debe ayudar al usuario a entender cómo funciona el sistema y por qué se comporta de cierta manera.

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
* `ProductoTienda` es la unidad publicada.
* Los costes de proveedor y las credenciales de API no deben exponerse a través de la API de admin ni del dashboard.
* Publicar en Shopify o activar gasto publicitario en vivo requiere una aprobación humana registrada.

## Cuándo Usarlo

Usar este skill para preguntas como:

* "¿Para qué sirve esto?"
* "¿Por qué pasa esto?"
* "¿Cómo funciona este flujo de trabajo?"
* "¿Cuál es la diferencia entre X e Y?"
* "¿Por qué debería usar ramas/worktrees?"
* "¿Qué está haciendo OpenSpec aquí?"
* "¿En qué se diferencia Claude Code de Cursor?"
* "¿Qué significa este error de Git?"
* "¿Por qué separamos CandidatoProducto y SenalInvestigacion?"
* "¿Por qué necesitamos data-model.md y api-spec.yml?"

No usar este skill cuando el usuario pida directamente editar un archivo, crear una spec, implementar código, commitear cambios, o ejecutar un flujo de trabajo. En esos casos, usar el skill de implementación o flujo de trabajo adecuado.

## Manejo de Entrada

Si se proporciona `$ARGUMENTS`, usarlo como el tema.

Si no se pasan argumentos, usar el contexto de la conversación actual.

Si el tema no está claro, preguntar al usuario qué quiere que se le explique.

No inventar un tema.

## Carga Selectiva de Contexto

Usar carga selectiva de contexto.

No leer todo el repositorio.

Leer solo lo necesario para explicar el tema.

Fuentes recomendadas:

### Explicación general del proyecto

* `docs/base-standards.md`
* `README.md`

### Concepto de backend

* `docs/backend-standards.md`
* `docs/data-model.md`
* `docs/api-spec.yml`

### Concepto de frontend

* `docs/frontend-standards.md`
* `docs/api-spec.yml`

### Concepto de OpenSpec / SDD

* `openspec/config.yaml`
* `docs/openspec-tasks-mandatory-steps.md`
* Archivos relevantes bajo `ai-specs/skills/`

### Concepto de GitHub / commit / rama

* `ai-specs/skills/commit/SKILL.md`
* `ai-specs/skills/using-git-worktrees/SKILL.md`

### Concepto de documentación

* `docs/documentation-standards.md`

No cargar docs de frontend para conceptos exclusivos de backend salvo que el impacto en frontend sea relevante.

No cargar docs de backend para conceptos exclusivos de frontend salvo que el impacto en API/backend sea relevante.

## Herramientas Externas

Las herramientas externas son opcionales.

* Context7: usar solo cuando esté disponible en el entorno actual del agente y se necesite documentación oficial y actualizada de una librería.
* GitHub: usar solo cuando el estado del repositorio, rama, PR, o remoto de GitHub sea relevante.
* Jira: no usar salvo que el usuario lo pida explícitamente.
* Sentry: no usar salvo que el proyecto esté desplegado, Sentry esté configurado, y el usuario pregunte sobre revisión de errores en tiempo de ejecución.

No asumir que los MCPs configurados en Cursor están disponibles en Claude Code.

## Principios de Explicación

Al explicar, optimizar para:

* Claridad conceptual.
* Modelos mentales.
* Comprensión transferible.
* Razonamiento práctico.
* Terminología correcta.
* Relevancia para el proyecto del usuario.

Evitar:

* Lenguaje de marketing.
* Relleno motivacional.
* Teoría excesivamente amplia.
* Listas de comprobación sin explicar.
* Pasos procedimentales ciegos sin explicación.
* APIs especulativas o afirmaciones sin sustento.

Si hay incertidumbre, decir qué es incierto y qué habría que comprobar.

## Estructura de Respuesta

Usar esta estructura cuando sea apropiado.

### 1. Resumen del Concepto

Explicar:

* Qué es el concepto.
* Por qué existe.
* Dónde aparece en el proyecto o flujo de trabajo.
* Qué problema resuelve.

Mantenerlo conciso pero completo.

### 2. Modelo Mental

Proporcionar un modelo mental simple.

Ejemplos:

```text
Rama de Git = línea temporal separada de cambios.
Worktree de Git = carpeta separada vinculada a una rama separada.
Cambio de OpenSpec = contrato planificado antes de la implementación.
CandidatoProducto = lo que compró el cliente.
SenalInvestigacion = lo que la tienda pide al proveedor que cumpla.
```

Usar ASCII o diagramas de flujo simples cuando sea útil.

### 3. Ejemplo Práctico

Dar un ejemplo práctico vinculado a este proyecto.

Ejemplos:

* Funcionalidad de puntuación de candidatos de product-scout.
* Flujo de aprobación de campaña de anuncios.
* Flujo de PR de GitHub.
* Flujo de trabajo de Claude Code + Cursor.
* Alineación entre spec de API y modelo de datos.

Los fragmentos de código están permitidos solo cuando ayudan a explicar el concepto y no convierten la respuesta en una tarea de implementación.

### 4. Alternativas y Compensaciones

Cuando sea relevante, explicar de 2 a 4 alternativas.

Para cada alternativa:

* Qué es.
* Cuándo encaja.
* Cuándo es peor.
* Compensaciones en complejidad, mantenibilidad, seguridad, o velocidad.

### 5. Errores Comunes

Listar malentendidos o errores comunes.

Ejemplos:

* Pensar que los MCPs de Cursor están automáticamente disponibles en Claude Code.
* Tratar `CandidatoProducto` como la unidad publicada en lugar de `ProductoTienda`.
* Mezclar el estado de investigación/aprobación con el estado de campaña/gasto en vivo.
* Ejecutar `/apply` antes de revisar los artefactos de OpenSpec.
* Crear commits antes de `/verify` y `/adversarial-review`.

### 6. Cuestionario Opcional

Si parece que el usuario está aprendiendo un concepto nuevo, proporcionar 3 preguntas breves.

No dar las respuestas inmediatamente.

Pedir al usuario que responda primero, luego dar feedback.

Saltar el cuestionario cuando el usuario pide una aclaración rápida o una decisión operativa.

## Estilo de Salida

Usar español para la conversación y para los artefactos técnicos, código, mensajes de commit, texto de PR, fragmentos de documentación, y contenido copiado del proyecto.

Ser estructurado y directo.

## Salvaguardas

* No implementar código.
* No editar archivos.
* No crear commits.
* No crear ramas.
* No ejecutar comandos.
* No requerir Jira, Sentry, ni MCPs externos.
* No asumir que los MCPs de Cursor están disponibles en Claude Code.
* No sobre-explicar temas no relacionados.
* No dar detalles de API sin sustento.
* No sustituir el skill de flujo de trabajo adecuado cuando el usuario pide realizar una acción.
* Mantener el uso de tokens proporcional a la pregunta.
* Preferir la documentación local del proyecto antes que referencias externas.

## Criterio de Éxito

Una explicación exitosa debe permitir al usuario razonar sobre problemas similares más adelante.

El usuario debería entender:

* Qué está pasando.
* Por qué se comporta así.
* Qué parte del sistema es responsable.
* Qué opciones existen.
* Qué error evitar la próxima vez.

# Prompt del usuario

$ARGUMENTS
