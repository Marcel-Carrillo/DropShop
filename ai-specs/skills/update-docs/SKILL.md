---

name: update-docs
description: Identificar y actualizar la documentación técnica requerida en base a los cambios implementados, usando carga selectiva de contexto y las reglas de documentación ecommerce del proyecto.
author: Marcel Carrillo
version: 1.0.0
--------------

# Skill update-docs

Usar este skill cuando los cambios implementados puedan requerir actualizaciones de la documentación técnica.

Este skill está pensado para flujos de trabajo de proyecto local/privado y no requiere Jira, Sentry, GitHub MCP, ni ningún sistema externo.

## Propósito

Mantener la documentación del proyecto alineada con la implementación real, los artefactos de OpenSpec, los contratos de API, el modelo de datos, las instrucciones de configuración, y las reglas de negocio.

Las actualizaciones de documentación deben ser mínimas, precisas, y directamente relacionadas con el cambio implementado.

## Contexto del Proyecto

Este proyecto es DropShop, un backend/dashboard interno que automatiza operaciones de tiendas de dropshipping detrás de una tienda Shopify.

Reglas de dominio importantes:

* Un `CandidatoProducto` nunca debe existir sin una `SenalInvestigacion` real y con timestamp.
* La viabilidad de producto se juzga según el margen neto (coste de proveedor + IVA + comisión de pasarela + CPA), nunca según el margen bruto en solitario.
* El presupuesto publicitario debe seguir las reglas de gasto mínimo y criterio de eliminación.
* Los costes de proveedor y las credenciales de API no deben exponerse a través de la API de admin ni del dashboard.
* La primera versión prioriza las validaciones manuales de aprobación sobre la automatización prematura.

## Cuándo Usarlo

Usar este skill cuando:

* Se haya implementado una funcionalidad.
* Un cambio de OpenSpec modifique requisitos, tareas, specs, o diseño.
* Cambien los endpoints de la API, los cuerpos de petición, los cuerpos de respuesta, los esquemas, los códigos de estado, o los formatos de error.
* Cambien entidades de dominio, campos, relaciones, validaciones, o reglas de persistencia.
* Cambien la arquitectura de backend, servicios, repositorios, controladores, esquema de Prisma, migraciones, o convenciones de testing.
* Cambien rutas de frontend, componentes, servicios, formularios, estados, comportamiento de UI, o convenciones de testing.
* Cambien las instrucciones de configuración, variables de entorno, scripts, Docker, comandos de Prisma, o comandos de testing.
* Cambien las reglas de documentación, reglas de agentes de IA, o reglas de flujo de trabajo.

No usar este skill para discusión puramente exploratoria salvo que el usuario pida actualizar documentación.

## Carga Selectiva de Contexto

Usar carga selectiva de contexto para reducir el uso de tokens.

Leer siempre:

* `docs/base-standards.md`
* `docs/documentation-standards.md`

Leer archivos adicionales solo cuando sea relevante:

### Cambios en el modelo de datos

Leer y actualizar:

* `docs/data-model.md`

Usar cuando los cambios afecten a:

* Entidades
* Campos
* Relaciones
* Reglas de validación
* Valores de estado
* Reglas de persistencia
* Esquema de Prisma
* Migraciones
* Comportamiento de dominio de proveedor/cliente/pedido/cumplimiento

### Cambios en la API

Leer y actualizar:

* `docs/api-spec.yml`

Usar cuando los cambios afecten a:

* Endpoints
* Métodos HTTP
* Parámetros de ruta
* Parámetros de consulta
* Cuerpos de petición
* Cuerpos de respuesta
* Códigos de estado
* Formatos de error
* Esquemas de API
* Reglas de exposición de la API de admin/dashboard

### Cambios de backend

Leer y actualizar cuando sea relevante:

* `docs/backend-standards.md`
* `docs/development_guide.md`

Usar cuando los cambios afecten a:

* Arquitectura de backend
* Estructura de carpetas
* Controladores
* Rutas
* Servicios
* Repositorios
* Objetos de dominio
* Uso de Prisma
* Configuración de base de datos
* Comandos de testing
* Convenciones de serverless/despliegue

### Cambios de frontend

Leer y actualizar cuando sea relevante:

* `docs/frontend-standards.md`
* `docs/development_guide.md`

Usar cuando los cambios afecten a:

* Rutas
* Componentes React
* Servicios
* Formularios
* Estado de UI
* Comportamiento de validación
* Estados de carga o error
* Testing de Playwright o frontend
* Variables de entorno

### Cambios en el flujo de trabajo de OpenSpec

Leer y actualizar cuando sea relevante:

* `docs/openspec-tasks-mandatory-steps.md`
* `openspec/config.yaml`
* Archivos relevantes bajo `ai-specs/skills/`
* Archivos relevantes bajo `ai-specs/agents/`

Usar cuando los cambios afecten a:

* Flujo de trabajo SDD
* Pasos de tarea requeridos
* Reglas de verificación
* Comportamiento de skills
* Comportamiento de agentes
* Reglas de eficiencia de tokens
* Uso de MCP externo

## Instrucciones

1. Identificar qué cambió.

   Usar solo fuentes de contexto relevantes como:

   * Conversación actual
   * Git diff
   * Artefactos de cambio de OpenSpec
   * Archivos modificados
   * Resultados de test
   * Resumen de implementación

2. Clasificar el cambio.

   Determinar si afecta a:

   * Modelo de datos
   * Contrato de API
   * Comportamiento de backend
   * Comportamiento de frontend
   * Configuración de desarrollo
   * Flujo de trabajo de testing
   * Flujo de trabajo de documentación
   * Flujo de trabajo de OpenSpec/SDD
   * Reglas de agente de IA o skill
   * Reglas de negocio de ecommerce

3. Seleccionar solo los archivos de documentación relevantes.

   No leer ni actualizar todos los archivos de documentación por defecto.

4. Actualizar la documentación con precisión.

   La documentación debe:

   * Reflejar el comportamiento implementado.
   * Mantenerse alineada con `docs/data-model.md` y `docs/api-spec.yml`.
   * Preservar la estructura y convenciones de nombrado existentes.
   * Usar únicamente español.
   * Evitar comportamiento futuro especulativo salvo que se marque explícitamente como alcance futuro.
   * Evitar cambiar el stack tecnológico, la arquitectura, o el modelo de negocio sin aprobación explícita del usuario.

5. Validar la consistencia de ecommerce.

   Cuando los cambios afecten al comportamiento de ecommerce, verificar que la documentación preserve estas reglas:

   * `CandidatoProducto` y `SenalInvestigacion` permanecen separados.
   * Los costes de proveedor y las credenciales de API no se exponen a través de la API de admin ni del dashboard.
   * `ProductoTienda` sigue siendo la unidad publicada.
   * Los registros de `SenalInvestigacion` capturan la fuente y el payload en el momento de la obtención.
   * Los tipos de estado no se mezclan.
   * Las validaciones manuales de aprobación siguen siendo el supuesto de la primera versión salvo que se cambien explícitamente.

6. Si la documentación ya es precisa, no editar archivos.

   En su lugar, informar:

   ```text
   No se requieren actualizaciones de documentación.
   ```

7. Si falta información requerida, pedir aclaración antes de hacer cambios amplios de documentación.

## Formato de Salida

Después de revisar y actualizar la documentación, devolver:

```markdown
## Resumen de Actualización de Documentación

### Documentación Cambiada

- `<archivo>`: <qué cambió>

### Documentación No Cambiada

- `<archivo>`: <por qué no se requirió actualización>

### Comprobaciones de Consistencia

- Alineación con el modelo de datos: <Correcta | Necesita revisión | No aplica>
- Alineación con la spec de API: <Correcta | Necesita revisión | No aplica>
- Alineación con estándares de backend: <Correcta | Necesita revisión | No aplica>
- Alineación con estándares de frontend: <Correcta | Necesita revisión | No aplica>
- Reglas de negocio de ecommerce: <Correctas | Necesitan revisión | No aplica>

### Preguntas Abiertas

- <Pregunta, o "Ninguna">
```

## Salvaguardas

* No actualizar Jira, Sentry, GitHub, ni sistemas externos.
* No usar MCPs externos salvo que el usuario los solicite explícitamente.
* No implementar código.
* No crear commits.
* No archivar cambios de OpenSpec.
* No cambiar la arquitectura del proyecto, el stack, el modelo de despliegue, el estilo de API, el modelo de negocio, o los supuestos de cumplimiento de proveedor sin aprobación explícita del usuario.
* No leer documentación de frontend para cambios exclusivos de backend salvo que deba analizarse el impacto en frontend.
* No leer documentación de backend para cambios exclusivos de frontend salvo que deba analizarse el impacto en backend o API.
* No reescribir archivos de documentación completos cuando una edición puntual es suficiente.
* Mantener las actualizaciones mínimas, precisas, y trazables al cambio implementado.
