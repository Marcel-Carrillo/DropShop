---
name: enrich-us
description: Analizar y enriquecer historias de usuario con detalle técnico completo y listo para implementar, a partir de la entrada directa de un ticket o de Jira.
author: Marcel Carrillo
version: 1.0.0
---
# Skill enrich-us

Usarlo cuando este flujo de trabajo sea requerido en el proyecto.

## Instrucciones

Analiza y enriquece el ticket: $ARGUMENTS.

Sigue estos pasos:

1. Realiza primero el análisis funcional (OBLIGATORIO):
   - Carga y aplica `ai-specs/agents/growth-strategy-analyst.md` antes del enriquecimiento técnico.
   - Úsalo para analizar:
     - el valor para el usuario y los flujos de usuario afectados
     - el segmento de usuario objetivo y el encaje con el alcance del MVP
     - el impacto de negocio y el impacto operativo (de cara al cliente vs. interno)
     - suposiciones clave, riesgos, y restricciones
   - Este análisis funcional es obligatorio para toda funcionalidad nueva y mejora mayor.
   - Para tareas puramente técnicas de refactor/mantenimiento sin cambio de comportamiento de cara al usuario, indica explícitamente por qué el análisis de estrategia de producto no aplica.
2. Determina la fuente de entrada del ticket:
   - **Modo de entrada directa (por defecto cuando se proporciona el texto del ticket):** Usa el contenido del ticket compartido por el usuario en el prompt/chat.
   - **Modo Jira (opcional):** Si el usuario proporciona un id/clave de Jira, o pide usar Jira (incluyendo referencias como "el que está en progreso"), usa el MCP de Jira para obtener los detalles del ticket.
3. Actúa como un experto de producto con conocimiento técnico.
4. Comprende el problema descrito en el ticket.
5. Decide si la Historia de Usuario está completamente detallada según las buenas prácticas de producto. Valida que incluya:
   - Descripción funcional completa
   - Lista exhaustiva de campos a actualizar
   - Estructura y URLs de endpoints requeridos
   - Archivos/módulos a modificar según la arquitectura y las buenas prácticas
   - Definición de terminado (pasos de implementación y entrega)
   - Actualizaciones de documentación y tests unitarios
   - Requisitos no funcionales (seguridad, rendimiento, observabilidad, etc.)
6. Si la historia carece de suficiente detalle técnico para una implementación autónoma, proporciona una versión mejorada que sea más clara, más específica, y concisa, alineada con el paso 5. Usa el contexto técnico del proyecto de `@documentation`. Devuelve el resultado en markdown.
7. El formato de salida siempre debe incluir:
   - `## Análisis Funcional`
   - `## Original`
   - `## Mejorado`
8. En `## Análisis Funcional`, incluye como mínimo:
   - Resumen del problema y del valor para el usuario
   - Personas/segmentos afectados
   - Recomendación de alcance del MVP
   - Suposiciones y riesgos
   - División de impacto de cara al cliente vs. interno
9. **OBLIGATORIO — Mostrar siempre el resultado enriquecido en el chat antes de continuar.** Nunca interiorizar la versión enriquecida en silencio. El usuario debe ver `## Análisis Funcional`, `## Original`, y `## Mejorado` en la respuesta del chat. No pasar al siguiente paso de ningún flujo de trabajo hasta que se haya mostrado la salida enriquecida.
10. La escritura de vuelta a Jira es opcional y solo aplica en modo Jira:
    - Actualiza el ticket de Jira añadiendo el contenido mejorado después del contenido original, con secciones `h2` claras `[original]` y `[mejorado]` y formato legible (listas/fragmentos de código cuando sea útil).
    - Si el estado del ticket es `To refine`, muévelo a `Pending refinement validation`.

## Notas

- No requerir Jira cuando el usuario ya proporcionó directamente el contenido completo del ticket.
- Si la entrada es ambigua (por ejemplo, el usuario da una referencia corta sin contenido), preguntar si resolver vía Jira o pedir el texto completo del ticket.
