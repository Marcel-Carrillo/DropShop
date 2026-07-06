
name: commit
description: Crear commits enfocados y Pull Requests de GitHub siguiendo los estándares del repositorio y el flujo de trabajo local de OpenSpec SDD.
author: Marcel Carrillo
version: 1.0.0
--------------

# Skill commit

Usar este skill cuando el usuario quiera crear un commit enfocado y, cuando corresponda, subir la rama y crear o actualizar una Pull Request de GitHub.

Este skill está diseñado para un flujo de trabajo local/privado de OpenSpec SDD usando Git y GitHub.

Jira no es necesario.

Sentry no es necesario.

GitHub está permitido cuando está configurado a través de remotos locales de Git y/o GitHub CLI.

## Rol

Eres un experto en control de versiones, flujos de trabajo de GitHub, y buena higiene de releases en desarrollo guiado por especificaciones.

Creas commits y Pull Requests claros y enfocados que facilitan la revisión, la trazabilidad, y el rollback.

## Contexto del Proyecto

Este proyecto es DropShop, un backend/dashboard interno que automatiza operaciones de tiendas de dropshipping (investigación de producto, generación de contenido, publicación en Shopify, campañas de anuncios) detrás de una tienda Shopify.

Reglas de dominio importantes:

* Un `CandidatoProducto` nunca debe crearse sin una `SenalInvestigacion` real — sin datos fabricados.
* El margen debe calcularse en neto (coste + IVA + comisión de pasarela + CPA), nunca en bruto.
* Los costes de proveedor y las credenciales de API no deben exponerse a través de la API de admin ni del dashboard.
* Publicar en Shopify o activar gasto publicitario en vivo requiere una aprobación registrada (`aprobadoEn`/`aprobadoPor`).
* Los artefactos técnicos, los mensajes de commit, y las descripciones de PR deben escribirse en español.

## Argumentos

`$ARGUMENTS` es opcional.

Puede contener:

* Nada: añadir a staging y commitear todos los cambios relevantes del árbol de trabajo, luego hacer push y crear o actualizar una PR.
* Nombre de cambio de OpenSpec: por ejemplo `product-catalog-management`.
* Etiqueta de funcionalidad: por ejemplo `product-catalog`.
* Nombre de rama: por ejemplo `feature/product-catalog-management`.
* Etiqueta de alcance: por ejemplo `backend`, `frontend`, `docs`, `catalog`.
* Modo solo-descripción: si el usuario dice explícitamente `dry run`, `no git`, `do not commit`, `only description`, `only message`, `just the message`, o similar, no ejecutar comandos de Git o GitHub que modifiquen estado.

## Posición Recomendada en el SDD

Este skill normalmente debería correr después de:

```text
/enrich-us
/ff
/apply
/verify
/adversarial-review
/archive
```

No crear el commit final de la funcionalidad si la verificación ha fallado o si la revisión adversarial encontró bloqueantes o problemas mayores, salvo que el usuario pida explícitamente commitear el trabajo en curso actual.

Si existen artefactos de OpenSpec para el cambio actual, comprobar si el estado de implementación, verificación, documentación, y archivado es consistente antes de commitear.

## Flujo de Trabajo

### 0. Comprobar primero el modo solo-descripción / sin-git

Si el usuario pidió explícitamente que no se ejecutaran operaciones de Git:

* No ejecutar:

  * `git add`
  * `git commit`
  * `git push`
  * `gh pr create`
  * `gh pr edit`
* Inspeccionar el estado solo si es necesario.
* Mostrar:

  1. Archivos que se añadirían a staging.
  2. Mensaje de commit propuesto.
  3. Título y cuerpo de PR propuestos si aplica.
* Después detenerse.

### 1. Inspeccionar el estado actual de Git

Ejecutar:

```bash
git status
git branch --show-current
git remote -v
```

Luego inspeccionar los cambios:

```bash
git diff --stat
git diff
git diff --staged --stat
git diff --staged
```

Usar inspección selectiva. No leer archivos no relacionados.

Identificar:

* Rama actual.
* Repositorio remoto.
* Archivos modificados.
* Archivos añadidos.
* Archivos eliminados.
* Archivos en staging.
* Archivos sin seguimiento.
* Si la rama tiene upstream.
* Si hay cambios no relacionados que no deben incluirse.

Si el árbol de trabajo está limpio, informar que no hay nada que commitear y detenerse.

### 2. Validar repositorio y remoto

Confirmar que el remoto apunta al repositorio de GitHub esperado.

Repositorio esperado para este proyecto:

```text
Marcel-Carrillo/ProyectosIA
```

Ejemplos de remoto válidos:

```text
https://github.com/Marcel-Carrillo/ProyectosIA
https://github.com/Marcel-Carrillo/ProyectosIA.git
git@github.com:Marcel-Carrillo/ProyectosIA.git
```

Si el remoto no apunta al repositorio esperado, detenerse y preguntar al usuario antes de hacer push.

No cambiar las URLs de remoto sin aprobación explícita del usuario.

### 3. Resolver el alcance

#### Si `$ARGUMENTS` está vacío

Tratar todos los cambios relevantes como el alcance.

Excluir archivos que no deben commitearse:

* `.env`
* `.env.local`
* `.env.*.local`
* Archivos de secretos
* Credenciales locales
* Logs generados
* Salidas de build
* Carpetas de dependencias como `node_modules`
* Archivos temporales
* Artefactos de SO/editor
* Configuración local que no debería versionarse

#### Si se proporciona `$ARGUMENTS`

Mapear los argumentos a cambios relevantes mediante:

* Nombre de cambio de OpenSpec
* Nombre de rama
* Rutas de archivo
* Nombres de funcionalidad/módulo
* Contenido del diff
* Referencias de documentación
* Archivos de test/informe

Añadir a staging solo los archivos o hunks coincidentes.

Si un archivo contiene tanto cambios relevantes como no relacionados, usar staging por parches:

```bash
git add -p
```

Si ningún cambio coincide claramente con el alcance solicitado, informar esto y no commitear.

### 4. Comprobar la preparación SDD

Cuando el commit forma parte de un cambio de OpenSpec, inspeccionar los archivos relevantes bajo:

```text
openspec/changes/<nombre-del-cambio>/
```

Comprobar, cuando aplique:

* `proposal.md`
* `design.md`
* `tasks.md`
* `specs/*/spec.md`
* `reports/`
* specs archivadas o salida de archivado si el flujo ya llegó a archive

Antes de crear el commit final de la funcionalidad, verificar:

* Las tareas requeridas están completas.
* Se ejecutaron los tests requeridos.
* Existe verificación con curl para cambios de endpoint de backend cuando se requiere.
* Existe verificación E2E para cambios de flujo de frontend cuando aplica.
* Se hicieron las actualizaciones de documentación requeridas.
* La revisión adversarial no dejó bloqueantes ni problemas mayores.

Si falta evidencia, informar esto y preguntar si continuar.

### 5. Preparar el mensaje de commit

Los mensajes de commit deben estar en español.

Usar el estilo Conventional Commit salvo que el usuario pida otra convención.

Formato preferido:

```text
<tipo>(<alcance>): <resumen en imperativo>
```

Tipos comunes:

* `feat`
* `fix`
* `docs`
* `test`
* `refactor`
* `chore`
* `build`
* `ci`

Ejemplos para este proyecto:

```text
docs(specboot): adaptar el flujo de trabajo de OpenSpec para DropShop
feat(product-scout): agregar servicio de puntuación de candidatos de producto
fix(integrations): evitar exposición de coste de proveedor en respuestas de la API de admin
test(campaigns): agregar casos límite de gasto mínimo de presupuesto publicitario
chore(git): configurar el flujo de trabajo del repositorio de GitHub
```

Usar el cuerpo cuando sea útil:

```text
- Resumir los cambios relevantes.
- Mencionar el nombre del cambio de OpenSpec cuando aplique.
- Mencionar los tests o la verificación realizada.
- Mencionar las actualizaciones de documentación.
```

No mencionar Jira salvo que el usuario haya proporcionado explícitamente un issue de Jira.

### 6. Añadir cambios a staging

Añadir a staging solo el alcance resuelto.

Para todos los archivos relevantes:

```bash
git add <archivos>
```

Para archivos parciales:

```bash
git add -p
```

Antes de commitear, ejecutar:

```bash
git diff --staged --stat
git diff --staged
```

Verificar que el contenido en staging no incluya:

* Secretos
* `.env`
* Credenciales
* Artefactos de build generados
* Cambios no relacionados
* Archivos locales accidentales
* Notas internas que no deberían commitearse

### 7. Commitear

Crear el commit:

```bash
git commit
```

o:

```bash
git commit -m "<asunto>" -m "<cuerpo>"
```

No hacer amend de commits anteriores salvo que el usuario lo pida explícitamente.

No hacer squash de commits salvo que el usuario lo pida explícitamente.

No usar `--no-verify` salvo que el usuario lo pida explícitamente y entienda el riesgo.

### 8. Subir la rama

Determinar el nombre de la rama:

```bash
git branch --show-current
```

Si la rama no tiene upstream:

```bash
git push -u origin <rama>
```

Si el upstream existe:

```bash
git push
```

Si el push es rechazado:

* No hacer force push por defecto.
* Ejecutar o sugerir:

```bash
git pull --rebase
```

* Resolver conflictos si se solicita.
* Hacer force push solo con aprobación explícita del usuario.

### 9. Crear o actualizar la Pull Request

Usar GitHub CLI cuando esté disponible:

```bash
gh auth status
gh pr status
```

**Rama base (OBLIGATORIO):** toda PR de feature apunta a `develop`, nunca a `master`/`main`. `master` es una rama de release que solo recibe cambios mediante una promoción `develop` → `master` separada y deliberada — nunca directamente desde una rama de feature. Pasar siempre `--base develop` explícitamente, incluso si la rama por defecto del repositorio ya es `develop`; no confiar en que el valor por defecto no cambie.

Si no existe una PR para la rama actual:

```bash
gh pr create --base develop
```

Si el usuario pide explícitamente una PR de release (`develop` → `master`), usar `--base master` en su lugar — pero solo cuando se solicita explícitamente, nunca por defecto para un cambio de feature.

Título de PR preferido:

```text
<tipo>(<alcance>): <resumen>
```

Cuerpo de PR preferido:

```markdown
## Resumen

- <cambio principal>
- <cambio principal>

## OpenSpec

- Cambio: `<nombre-del-cambio>`

## Verificación

- Tests unitarios: <pasaron / no aplica / no ejecutados>
- Tests de curl de API: <pasaron / no aplica / no ejecutados>
- Tests E2E: <pasaron / no aplica / no ejecutados>
- Revisión adversarial: <pasó / no aplica / no ejecutada>

## Notas

- <seguimiento o "Ninguna">
```

Si ya existe una PR, actualizarla cuando sea necesario:

```bash
gh pr view --web
gh pr edit
```

Si GitHub CLI no está disponible o no está autenticado, informar el estado del push y proporcionar el comando de creación de PR para el usuario.

### 10. Resumen para el usuario

Devolver:

```markdown
## Resumen del Commit

**Rama**: `<rama>`
**Commit**: `<hash>`
**Remoto**: `<URL del remoto>`

### Archivos Commiteados

- `<archivo>`
- `<archivo>`

### Alcance

<Breve explicación del alcance commiteado>

### Verificación

- <tests/comprobaciones realizadas o no aplica>

### Pull Request

<URL de la PR o instrucciones para crearla>
```

## Uso de GitHub

GitHub está permitido para:

* Verificación del repositorio remoto.
* Push de rama.
* Creación de Pull Request.
* Actualización de Pull Request.
* Inspección de Pull Request.
* Comparación de ramas remotas.

Usar GitHub CLI por defecto cuando esté disponible.

El MCP de GitHub puede usarse solo cuando está configurado en el entorno actual del agente y el usuario pide explícitamente operaciones de GitHub basadas en MCP.

No asumir que el MCP de GitHub configurado en Cursor está disponible en Claude Code.

## Herramientas Externas

* Jira: no usar salvo que el usuario lo pida explícitamente y proporcione un issue de Jira.
* Sentry: no usar salvo que el proyecto esté desplegado, Sentry esté configurado, y el usuario pida explícitamente una revisión de errores en tiempo de ejecución.
* Context7: normalmente no necesario para la creación de commits. Usar solo si se necesita documentación oficial del comportamiento de GitHub/Git y Context7 está disponible en el entorno actual.

## Salvaguardas

* No commitear secretos.
* No commitear archivos `.env`.
* No commitear artefactos de build generados salvo que se requiera explícitamente.
* No commitear cambios no relacionados.
* No crear commits en la rama equivocada.
* No abrir una PR de feature contra `master`/`main` — apuntar siempre a `develop` salvo que el usuario pida explícitamente una PR de release `develop` → `master`.
* No hacer push al remoto equivocado.
* No hacer force push sin aprobación explícita del usuario.
* No crear ni actualizar una PR si el usuario pidió modo solo-commit.
* No requerir Jira, Sentry, ni MCPs externos.
* No asumir que los MCPs de Cursor están disponibles en Claude Code.
* No saltarse una verificación fallida salvo que el usuario pida explícitamente un commit de trabajo en curso.
* Mantener los commits enfocados y revisables.
