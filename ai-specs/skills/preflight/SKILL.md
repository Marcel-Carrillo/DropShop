# Skill Preflight

Usar este skill antes de cualquier tarea grande que implique implementación, despliegue, GitHub, Jira, Stripe, OAuth, AWS, u OpenSpec.

## Comprobaciones Requeridas

1. Comprobar la rama actual:
   - `git branch --show-current`

2. Comprobar el árbol de trabajo:
   - `git status --short`

3. Comprobar la rama de destino:
   - Confirmar si la tarea apunta a `develop`, `master`, u otra rama.

4. Comprobar la autenticación de GitHub CLI:
   - `gh auth status`

5. Comprobar los servidores MCP disponibles:
   - Atlassian/Jira
   - Stripe, si hay pagos involucrados
   - GitHub, si hay trabajo de PR o issues involucrado

6. Comprobar las variables de entorno requeridas:
   - Usar primero el entorno del shell.
   - Si faltan en Windows, comprobar el registro/entorno a través de PowerShell antes de asumir que no existen.

7. Comprobar la configuración de AWS cuando hay despliegue involucrado:
   - Cuenta de AWS actual.
   - Región actual.
   - Región de `serverless.yml`.
   - Variables de entorno de despliegue requeridas.

8. Comprobar los comandos de test relevantes:
   - Tests de backend.
   - Tests de frontend.
   - Typecheck.
   - Lint.
   - E2E, cuando hay comportamiento de UI involucrado.

## Reglas

- No editar código antes de completar la verificación previa.
- Informar los bloqueantes con claridad.
- Si existe un bloqueante, detenerse y pedir corrección salvo que exista una alternativa segura y documentada.
