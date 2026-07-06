---

name: using-git-worktrees
description: Usar al empezar trabajo de funcionalidad que debe aislarse del workspace actual mediante una rama de feature o un worktree opcional de Git.
author: Marcel Carrillo
version: 1.0.0
--------------

# Skill Using Git Worktrees

Usar este skill al empezar trabajo de funcionalidad que necesita aislamiento del workspace actual.

Este proyecto usa un flujo de trabajo local/privado de OpenSpec SDD con Cursor, Claude Code, Git, y GitHub.

Los worktrees de Git son opcionales.

Las ramas de feature son el mecanismo de aislamiento por defecto.

Usar worktrees de Git solo cuando el usuario quiera explícitamente un directorio de trabajo separado o cuando el workspace actual contenga trabajo no relacionado que no deba mezclarse con la nueva funcionalidad.

## Propósito

Proteger el workspace principal de cambios accidentales mientras se trabaja en funcionalidades de OpenSpec.

Flujo de trabajo recomendado:

```text
/enrich-us
/ff
crear rama de feature o worktree
/apply
/verify
/adversarial-review
/commit
subir la rama
crear PR
/archive
```

## Integración con el Desarrollo Guiado por Especificaciones

Usar este skill como la validación de aislamiento antes de que empiece el trabajo de implementación.

Cuando se integra con comandos de OpenSpec:

* Durante `/opsx:propose`: decidir la estrategia de rama/worktree para el cambio que viene y establecer el nombre de la rama de destino.
* Durante `/opsx:apply`: asegurar que el cambio corre en una rama/worktree aislada antes de editar archivos.
* En `tasks.md`: mantener "Paso 0: Crear Rama de Feature" como obligatorio. Si se usa un worktree, el Paso 0 sigue aplicando a la rama dentro de ese worktree.
* Durante `/opsx:archive`: no eliminar worktrees automáticamente. La limpieza es explícita y solo después de confirmar el merge/cierre.

El objetivo es un aislamiento determinista sin cambiar el orden obligatorio de tareas de OpenSpec.

## Contexto del Proyecto

Repositorio:

```text
Marcel-Carrillo/ProyectosIA
```

Carpetas principales del proyecto:

```text
docs/
ai-specs/
openspec/
```

Este proyecto es DropShop, un backend/dashboard interno que automatiza operaciones de tiendas de dropshipping detrás de una tienda Shopify.

Reglas de negocio críticas:

* Un `CandidatoProducto` nunca debe crearse sin una `SenalInvestigacion` real.
* El margen debe calcularse en neto (coste + IVA + comisión de pasarela + CPA), nunca en bruto.
* Los costes de proveedor y las credenciales de API no deben exponerse a través de la API de admin ni del dashboard.
* Publicar en Shopify o activar gasto publicitario en vivo requiere una aprobación registrada.
* La primera versión prioriza las validaciones manuales de aprobación sobre la automatización prematura.

## Estrategia de Aislamiento

Usar este orden de prioridad:

1. Si ya se está en una rama de feature adecuada, continuar ahí.
2. Si se está en `main`, `master`, o `develop`, crear una rama de feature **desde `develop`** — `develop` es la rama de integración desde la que deben crearse todas las ramas de feature y a la que deben volver mediante PR. Si actualmente se está en `main`/`master`, ejecutar primero `git fetch origin && git checkout develop && git pull`, y luego crear la rama desde `develop`. Nunca crear ramas directamente desde `main`/`master` para trabajo de feature.
3. Si el usuario pide explícitamente un directorio separado, crear un worktree de Git.
4. Si el workspace tiene cambios locales no relacionados, preguntar si crear un worktree antes de empezar.
5. No crear un worktree automáticamente sin aprobación del usuario.

## Cuándo Usar una Rama de Feature

Usar una rama de feature normal cuando:

* El workspace está limpio.
* La tarea es pequeña o mediana.
* El usuario no necesita varios directorios de trabajo en paralelo.
* Cursor y Claude Code ya están abiertos en la raíz del proyecto.

Ejemplos de nombres de rama:

```text
feature/product-catalog-management
feature/supplier-management
feature/customer-orders
docs/specboot-workflow
chore/github-setup
```

## Cuándo Usar un Worktree de Git

Usar un worktree de Git cuando:

* El usuario pide explícitamente un worktree.
* Hay cambios locales no relacionados que no deben mezclarse.
* El usuario quiere trabajar en varias funcionalidades en paralelo.
* Un experimento arriesgado debe aislarse del checkout principal.

Ubicación por defecto del worktree:

```text
<repo>/.worktrees/<nombre-de-rama>
```

El directorio `.worktrees/` debe estar ignorado por Git.

## Paso 0: Detectar Aislamiento Existente e Inspeccionar el Estado Actual

Antes de crear nada, detectar si ya se está en un workspace aislado.

Ejecutar:

```bash
GIT_DIR=$(cd "$(git rev-parse --git-dir)" 2>/dev/null && pwd -P)
GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" 2>/dev/null && pwd -P)
BRANCH=$(git branch --show-current)
```

Comprobación de submódulo:

```bash
git rev-parse --show-superproject-working-tree 2>/dev/null
```

Interpretación:

* Si `GIT_DIR != GIT_COMMON` y el comando de submódulo devuelve vacío, ya se está en un worktree vinculado.
  * Continuar en este workspace aislado.
  * No crear otro worktree.
* Si `GIT_DIR == GIT_COMMON` (o se está en un submódulo), tratarlo como un checkout normal y continuar con los pasos de inspección/decisión de abajo.

Luego inspeccionar el estado del repositorio:

Ejecutar:

```bash
git status
git branch --show-current
git remote -v
```

Comprobar también el estado del worktree:

```bash
git worktree list
```

Identificar:

* Rama actual.
* Si el árbol de trabajo está limpio.
* Si hay cambios no relacionados.
* Si el remoto apunta a `Marcel-Carrillo/ProyectosIA`.
* Si la rama actual es `main`, `master`, o ya es una rama de feature.

Si ya se está en un worktree vinculado, informar:

```text
Ya se está en el workspace aislado en <ruta> en la rama <nombre>.
```

Si el remoto no apunta al repositorio esperado, detenerse y preguntar al usuario antes de continuar.

Ejemplos de remoto esperados:

```text
https://github.com/Marcel-Carrillo/ProyectosIA
https://github.com/Marcel-Carrillo/ProyectosIA.git
git@github.com:Marcel-Carrillo/ProyectosIA.git
```

## Paso 1: Decidir Rama o Worktree (Guiado por Spec)

### Si ya se está en una rama de feature adecuada

Continuar en la rama actual.

Informar:

```text
Ya en la rama de feature: <nombre-de-rama>
```

### Si se está en `main` o `master`

Nunca crear ramas directamente desde `main`/`master`. Primero cambiar a `develop` y actualizarla, luego crear la rama desde ahí, salvo que el usuario haya pedido un worktree.

Ejemplo:

```bash
git fetch origin
git checkout develop
git pull
git checkout -b feature/<nombre-del-cambio>
```

### Si se está en `develop`

Actualizarla primero, luego crear la rama directamente desde ahí:

```bash
git pull
git checkout -b feature/<nombre-del-cambio>
```

### Si existen cambios no relacionados

No continuar en silencio.

Preguntar al usuario:

```text
Existen cambios locales que pueden no estar relacionados con esta tarea. ¿Quieres crear un worktree aislado para la nueva funcionalidad, continuar en el workspace actual, o detenerte?
```

### Si el usuario quiere un worktree

Continuar con el Paso 2.

### Si esta es una implementación de OpenSpec (`/opsx:apply`)

Resolver `<nombre-del-cambio>` y usar:

```text
feature/<nombre-del-cambio>
```

como el nombre de rama por defecto tanto para el modo de rama estándar como para el modo worktree.

## Paso 2: Crear un Worktree de Git

Usar esto solo después de la aprobación del usuario.

### 2.1 Asegurar que `.worktrees/` esté ignorado

Comprobar:

```bash
git check-ignore -q .worktrees
```

Si `.worktrees/` no está ignorado, añadirlo a `.gitignore`:

```bash
echo ".worktrees/" >> .gitignore
```

Luego commitear este cambio por separado antes de crear el worktree, o preguntar al usuario si debería incluirse en el commit de configuración actual.

No crear un worktree dentro de un directorio con seguimiento de Git.

### 2.2 Crear el worktree

Desde la raíz del repositorio principal:

```bash
SOURCE_ROOT=$(git rev-parse --show-toplevel)
LOCATION="$SOURCE_ROOT/.worktrees"
BRANCH_NAME="feature/<nombre-del-cambio>"

mkdir -p "$LOCATION"
git worktree add "$LOCATION/$BRANCH_NAME" -b "$BRANCH_NAME"
cd "$LOCATION/$BRANCH_NAME"
```

Si el shell no soporta sintaxis de Bash, usar comandos equivalentes de PowerShell o pedir al usuario que ejecute los comandos manualmente.

Equivalente en PowerShell:

```powershell
$SOURCE_ROOT = git rev-parse --show-toplevel
$LOCATION = Join-Path $SOURCE_ROOT ".worktrees"
$BRANCH_NAME = "feature/<nombre-del-cambio>"
$WORKTREE_PATH = Join-Path $LOCATION $BRANCH_NAME

New-Item -ItemType Directory -Force -Path $LOCATION
git worktree add $WORKTREE_PATH -b $BRANCH_NAME
Set-Location $WORKTREE_PATH
```

### 2.3 Copiar la configuración local de Claude solo si es necesario

Si el usuario espera que el comportamiento de Claude Code coincida con el checkout principal, copiar la configuración local de Claude cuando exista:

```bash
for claude_settings in ".claude/settings.json" ".claude/settings.local.json"; do
  if [ -f "$SOURCE_ROOT/$claude_settings" ]; then
    mkdir -p ".claude"
    cp -p "$SOURCE_ROOT/$claude_settings" "./$claude_settings"
  fi
done
```

No copiar secretos.

No copiar archivos locales no relacionados.

Si `.claude/skills` o `.cursor` usa symlinks, verificar que el worktree siga resolviendo las mismas rutas relativas al proyecto.

## Paso 3: Configuración del Proyecto

No instalar dependencias automáticamente.

No ejecutar `npm install`, `npm ci`, `docker-compose`, migraciones, o comandos de build salvo que el usuario lo apruebe explícitamente.

En su lugar, detectar qué haría falta e informarlo.

Ejemplos:

```text
Se detectó package.json. Puede ser necesaria la instalación de dependencias.
Se detectó docker-compose.yml. Puede ser necesario iniciar la base de datos.
Se detectó prisma/schema.prisma. Puede ser necesaria la generación o migración de Prisma.
```

Si el usuario aprueba la configuración, ejecutar solo comandos definidos por el proyecto.

Preferir:

```bash
npm ci
```

en lugar de:

```bash
npm install
```

cuando existe `package-lock.json`.

## Paso 4: Verificación de Línea Base

La verificación de línea base es recomendada pero no siempre obligatoria.

Ejecutar comprobaciones de línea base solo cuando el código relevante del proyecto exista y el usuario apruebe la ejecución de comandos.

Comandos posibles:

```bash
npm test
npm run lint
npm run typecheck
```

No inventar comandos.

Comprobar primero `package.json`.

Si todavía no existe código de backend/frontend, informar:

```text
Todavía no se ha detectado código de aplicación. Los tests de línea base no aplican.
```

Si los tests fallan, informar el fallo y preguntar si investigar o continuar.

No continuar en silencio si fallan los tests de línea base.

## Paso 5: Limpieza del Worktree

Limpiar un worktree solo cuando el usuario confirme explícitamente que ya no se necesita.

Nunca eliminar un worktree con trabajo sin guardar.

### 5.1 Verificar que no hay trabajo que perder

Dentro del worktree:

```bash
git status --porcelain
git log @{u}.. 2>/dev/null
```

Si alguno de los comandos devuelve salida:

* Detenerse.
* Informar el trabajo sin commitear o sin subir.
* Preguntar si commitear, subir, guardar en stash, o descartar.

No forzar la eliminación de nada sin confirmación explícita.

### 5.2 Eliminar el worktree

Salir primero del worktree.

Luego ejecutar:

```bash
git worktree remove <ruta-del-worktree>
git worktree prune
```

Forzar la eliminación solo si el usuario lo confirma explícitamente:

```bash
git worktree remove --force <ruta-del-worktree>
```

### 5.3 Eliminar la rama solo cuando sea seguro

Preferir eliminación segura:

```bash
git branch -d <nombre-de-rama>
```

Usar eliminación forzada solo con confirmación explícita:

```bash
git branch -D <nombre-de-rama>
```

No eliminar ramas remotas salvo que el usuario lo pida.

## Integración con GitHub

GitHub está permitido para:

* Verificar el repositorio remoto.
* Subir ramas de feature.
* Crear Pull Requests a través de `gh`.
* Inspeccionar el estado de la PR.

Usar GitHub CLI cuando esté disponible:

```bash
gh auth status
gh pr status
```

No requerir GitHub MCP.

El MCP de GitHub puede usarse solo cuando está configurado en el entorno actual del agente y el usuario lo solicita explícitamente.

No asumir que el MCP de GitHub configurado en Cursor está disponible en Claude Code.

## Context7

Context7 normalmente no es necesario para la configuración de rama o worktree.

Usar Context7 solo cuando:

* Esté disponible en el entorno actual del agente.
* Se necesite documentación oficial y actualizada de Git, GitHub, Claude Code, u OpenSpec.
* El usuario pida explícitamente verificación respaldada por documentación.

No asumir que Context7 configurado en Cursor está disponible en Claude Code.

## Formato de Salida

Al preparar una rama de feature o worktree, devolver:

```markdown
## Resumen de Aislamiento de Workspace

**Modo**: Rama de feature | Worktree de Git | Workspace actual
**Rama**: `<nombre-de-rama>`
**Ruta**: `<ruta>`
**Remoto**: `<url-del-remoto>`

### Estado del Repositorio

- Árbol de trabajo: <limpio / tiene cambios existentes>
- Upstream: <configurado / no configurado>
- Objetivo remoto: <verificado / necesita revisión>

### Configuración

- Instalación de dependencias: <no ejecutada / ejecutada / no aplica>
- Tests de línea base: <no ejecutados / pasaron / fallaron / no aplica>

### Siguiente Paso

<Comando o acción recomendada siguiente>
```

Al limpiar un worktree, devolver:

```markdown
## Resumen de Limpieza de Worktree

**Worktree eliminado**: `<ruta>`
**Rama**: `<nombre-de-rama>`
**Rama eliminada**: Sí | No
**Rama remota eliminada**: Sí | No

### Comprobaciones de Seguridad

- Cambios sin commitear: Ninguno | Presentes
- Commits sin subir: Ninguno | Presentes
- Confirmación del usuario: Sí | No
```

## Salvaguardas

* No crear un worktree sin aprobación del usuario.
* No crear un worktree si una rama de feature normal es suficiente salvo que el usuario lo pida.
* No instalar dependencias automáticamente.
* No ejecutar migraciones automáticamente.
* No ejecutar comandos de Docker automáticamente.
* No ejecutar comandos de configuración que modifiquen estado sin aprobación del usuario.
* No eliminar worktrees con trabajo sin guardar.
* No forzar la eliminación de ramas sin confirmación explícita.
* No hacer force push.
* No cambiar remotos de Git sin confirmación explícita.
* No hacer push a un remoto que no esté verificado como el repositorio esperado.
* No asumir que los MCPs de Cursor están disponibles en Claude Code.
* No requerir Jira, Sentry, ni MCPs externos.
* Mantener el aislamiento del workspace proporcional a la complejidad de la tarea.
