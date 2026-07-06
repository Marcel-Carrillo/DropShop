# Skill OpenSpec Verify

Usar este skill antes de marcar cualquier tarea de OpenSpec como completada.

## Proceso de Verificación

Para cada tarea:

1. Leer el texto de la tarea.
2. Identificar la implementación esperada.
3. Localizar la implementación en el código.
4. Verificarla usando uno de los tipos de evidencia definidos en `docs/base-standards.md` (Sección 6, Puerta de Verificación Obligatoria).
5. Registrar la evidencia.
6. Solo entonces marcar la tarea como `[x]`.

## Comportamiento Prohibido

Nunca marcar una tarea como completa porque:

- El código fue editado.
- La implementación parece obvia.
- Es probable que la tarea esté hecha.
- Una tarea relacionada pasó.
- El agente pretende completarla más tarde.

## Formato de Salida Requerido

Para cada tarea completada, informar:

- ID de tarea:
- Evidencia:
- Ruta de archivo:
- Comando de verificación:
- Resultado:
- Casilla actualizada: sí/no
