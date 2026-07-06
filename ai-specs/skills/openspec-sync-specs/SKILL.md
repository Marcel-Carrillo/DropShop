---

name: openspec-sync-specs
description: Sincronizar delta specs de un cambio activo de OpenSpec con las specs principales sin archivar el cambio. Usar cuando el usuario quiera actualizar las specs principales con cambios aceptados de una delta spec.
license: MIT
compatibility: Requiere OpenSpec CLI.
metadata:
author: Marcel Carrillo
version: "1.0"
generatedBy: "1.3.1"
--------------------

# Skill openspec-sync-specs

Sincronizar delta specs de un cambio activo de OpenSpec con las specs principales de OpenSpec.

Esta es una operación **guiada por el agente**. El agente lee las delta specs y edita directamente las specs principales para aplicar los cambios de forma inteligente.

> **Fuente canónica de verdad.** Este archivo es la definición única de la lógica de sincronización de specs.
> `/opsx:sync` (`.claude/commands/opsx/sync.md`, `.cursor/commands/opsx-sync.md`) y el
> paso de sincronización dentro de `/opsx:archive` remiten ambos a este archivo. Los mirrors
> generados por la CLI en `.claude/skills/openspec-sync-specs` / `.cursor/skills/openspec-sync-specs`
> son una versión más ligera por defecto y NO deben tratarse como canónicos. Hacer aquí todos los cambios de sincronización.

Este skill es útil cuando un cambio ha sido aceptado conceptualmente y las specs principales deben actualizarse, pero el cambio debe seguir activo y no debe archivarse todavía.

## Contexto del Proyecto

Este proyecto es DropShop, un backend/dashboard interno que automatiza operaciones de tiendas de dropshipping (investigación de producto, generación de contenido, publicación en Shopify, campañas de anuncios) detrás de una tienda Shopify.

Reglas de dominio importantes:

* Un `CandidatoProducto` nunca debe existir sin una `SenalInvestigacion` real y con timestamp — sin datos fabricados.
* La viabilidad del producto se juzga según el margen neto (coste de proveedor + IVA + comisión de pasarela + CPA), nunca según el margen bruto en solitario.
* El presupuesto publicitario debe seguir las reglas de gasto mínimo y criterio de eliminación, nunca diluirse en presupuestos diarios reducidos.
* Los costes de proveedor y las credenciales de API (Shopify, Meta, TikTok, BigBuy, Claude) no deben exponerse a través de la API de admin ni del dashboard.
* Publicar un producto en Shopify o activar gasto publicitario en vivo requiere una aprobación humana registrada.
* La primera versión prioriza las validaciones manuales de aprobación sobre la automatización prematura.

## Entrada

Opcionalmente especificar un nombre de cambio.

Si se omite, inferirlo del contexto de la conversación solo cuando sea inequívoco.

Si el nombre del cambio falta, es vago, o es ambiguo, listar los cambios disponibles y pedir al usuario que elija.

No adivinar ni autoseleccionar un cambio.

## Carga Selectiva de Contexto

Usar carga selectiva de contexto para reducir el uso de tokens.

Leer siempre:

* `docs/base-standards.md`
* `openspec/config.yaml`

Leer documentación adicional solo cuando sea relevante:

### Specs relacionadas con backend

* `docs/backend-standards.md`
* `docs/data-model.md`
* `docs/api-spec.yml`

### Specs relacionadas con frontend

* `docs/frontend-standards.md`
* `docs/api-spec.yml`

### Cambios solo de documentación

* `docs/documentation-standards.md`

### Cambios de dominio ecommerce

* `docs/data-model.md`
* `docs/api-spec.yml`

No leer estándares de frontend para sincronización de specs exclusiva de backend salvo que deba analizarse el impacto en frontend.

No leer estándares de backend para sincronización de specs exclusiva de frontend salvo que deba analizarse el impacto en backend o API.

## Pasos

### 1. Determinar el nombre del cambio

Si no se proporciona un nombre de cambio:

1. Ejecutar:

```bash
openspec list --json
```

2. Mostrar los cambios activos disponibles que contengan delta specs bajo:

```text
openspec/changes/<nombre-del-cambio>/specs/
```

3. Pedir al usuario que seleccione el cambio.

No adivinar ni autoseleccionar.

Si ningún cambio disponible contiene delta specs, informar al usuario y detenerse.

### 2. Encontrar delta specs

Buscar archivos de delta spec en:

```text
openspec/changes/<nombre-del-cambio>/specs/*/spec.md
```

Cada archivo de delta spec puede contener secciones como:

* `## ADDED Requirements`
* `## MODIFIED Requirements`
* `## REMOVED Requirements`
* `## RENAMED Requirements`

Si no se encuentran delta specs, informar al usuario y detenerse.

### 3. Leer cada delta spec y su spec principal correspondiente

Para cada capacidad con una delta spec en:

```text
openspec/changes/<nombre-del-cambio>/specs/<capability>/spec.md
```

Leer:

```text
openspec/changes/<nombre-del-cambio>/specs/<capability>/spec.md
```

Luego leer la spec principal correspondiente si existe:

```text
openspec/specs/<capability>/spec.md
```

Si la spec principal todavía no existe, prepararse para crearla.

### 4. Aplicar los cambios de forma inteligente

Aplicar los cambios delta a la spec principal.

#### ADDED Requirements

* Si el requisito no existe en la spec principal, añadirlo.
* Si el requisito ya existe, actualizarlo para que coincida con el delta y tratarlo como una modificación implícita.
* Preservar el contenido existente que no sea contradicho por el delta.

#### MODIFIED Requirements

* Encontrar el requisito en la spec principal.
* Aplicar solo los cambios descritos en el delta.
* Añadir nuevos escenarios cuando se proporcionen.
* Modificar los escenarios existentes cuando se cambien explícitamente.
* Actualizar la descripción del requisito cuando se cambie explícitamente.
* Preservar los escenarios y el contenido no mencionados en el delta.

#### REMOVED Requirements

* Eliminar todo el bloque del requisito de la spec principal.
* Si el requisito no existe, informarlo en el resumen.

#### RENAMED Requirements

* Encontrar el requisito `FROM`.
* Renombrarlo al requisito `TO`.
* Preservar sus escenarios y contenido salvo que el delta también los modifique.

### 5. Crear nuevas specs principales cuando sea necesario

Si la spec principal no existe:

1. Crear:

```text
openspec/specs/<capability>/spec.md
```

2. Añadir una breve sección `## Purpose`.
3. Añadir una sección `## Requirements`.
4. Aplicar los requisitos añadidos de la delta spec.

Marcar el texto de propósito incierto como `TBD` solo cuando no haya suficiente contexto.

### 6. Validar la consistencia del dominio ecommerce

Cuando la spec sincronizada afecte al comportamiento del dominio ecommerce, verificar que no viole estas reglas:

* No mezclar `CandidatoProducto` y `SenalInvestigacion`.
* No exponer el coste de proveedor ni las credenciales de API a través de la API de admin ni del dashboard.
* No mezclar los valores de estado de `CandidatoProducto`, `CampanaPublicitaria`, y `CreatividadAnuncio`.
* No tratar `Product` como la unidad publicada cuando el comportamiento debería aplicar a `ProductoTienda`.
* No introducir suposiciones internas de stock salvo que se solicite explícitamente.

Si se encuentra una posible inconsistencia, detenerse y pedir aclaración antes de editar la spec principal.

### 7. Resumir el resultado

Después de aplicar todos los cambios, resumir:

* Qué capacidades se actualizaron.
* Qué archivos de spec principal se crearon o editaron.
* Qué requisitos se añadieron, modificaron, eliminaron, o renombraron.
* Cualquier advertencia o pregunta sin resolver.
* Si `docs/data-model.md` o `docs/api-spec.yml` también podrían necesitar actualización.

## Referencia del Formato de Delta Spec

```markdown
## ADDED Requirements

### Requirement: New Feature
The system SHALL do something new.

#### Scenario: Basic case
- **WHEN** user does X
- **THEN** system does Y

## MODIFIED Requirements

### Requirement: Existing Feature
#### Scenario: New scenario to add
- **WHEN** user does A
- **THEN** system does B

## REMOVED Requirements

### Requirement: Deprecated Feature

## RENAMED Requirements

- FROM: `### Requirement: Old Name`
- TO: `### Requirement: New Name`
```

## Principio Clave: Fusión Inteligente

A diferencia de una fusión programática, este skill aplica **actualizaciones parciales**.

* Para añadir un escenario, incluir solo ese escenario bajo `MODIFIED Requirements`.
* El delta representa intención, no un reemplazo total.
* Preservar los requisitos y escenarios existentes no relacionados.
* Usar criterio para fusionar los cambios de forma sensata.
* Mantener la operación idempotente: ejecutarla dos veces debería producir el mismo resultado.

## Salida en Caso de Éxito

```markdown
## Specs Sincronizadas: <nombre-del-cambio>

Specs principales actualizadas:

**<capability-1>**
- Requisito añadido: "New Feature"
- Requisito modificado: "Existing Feature" añadiendo 1 escenario

**<capability-2>**
- Archivo de spec nuevo creado
- Requisito añadido: "Another Feature"

Advertencias:
- <Cualquier advertencia, o "Ninguna">

Impacto en documentación:
- docs/data-model.md: <Requerido | No requerido | Revisión recomendada>
- docs/api-spec.yml: <Requerido | No requerido | Revisión recomendada>

Las specs principales ahora están actualizadas.

El cambio sigue activo. Archivar solo cuando la implementación y la verificación estén completas.
```

## Salvaguardas

* No archivar el cambio.
* No implementar código.
* No crear commits.
* No actualizar Jira, Sentry, GitHub, ni sistemas externos.
* Leer tanto la delta spec como la spec principal antes de editar.
* Preservar el contenido existente no mencionado en el delta.
* Si algo no está claro, pedir aclaración.
* Mostrar qué se está cambiando.
* Mantener los cambios mínimos y enfocados.
* No cargar documentación de backend o frontend no relacionada.
* No usar MCPs externos salvo que el usuario los solicite explícitamente.
