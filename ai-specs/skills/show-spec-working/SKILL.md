---

name: show-spec-working
description: Demostrar cómo funciona un cambio de OpenSpec, funcionalidad, endpoint, o flujo de frontend usando el contexto local disponible del proyecto y pasos de verificación seguros.
author: Marcel Carrillo
version: 1.0.0
--------------

# Skill show-spec-working

Usar este skill cuando el usuario pida ver una funcionalidad, spec, endpoint, flujo de trabajo, o comportamiento funcionando.

Este skill es para **demostración y verificación**, no para implementación.

Debe probar el comportamiento usando el método más seguro disponible:

* Recorrido de frontend cuando existe un frontend y la automatización de navegador está disponible.
* Recorrido de la API de backend usando comandos explícitos de curl cuando existen endpoints.
* Recorrido de la spec cuando la implementación todavía no existe.
* Explicación basada en evidencia cuando no hay código ejecutable disponible.

## Contexto del Proyecto

Este proyecto es DropShop, un backend/dashboard interno que automatiza operaciones de tiendas de dropshipping detrás de una tienda Shopify.

El proyecto usa:

* Cursor
* Claude Code
* OpenSpec / Desarrollo Guiado por Especificaciones
* Git y GitHub
* Context7 opcional cuando está disponible en el entorno actual del agente
* Automatización de navegador opcional cuando está disponible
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

## Frases Disparadoras

Usar este skill cuando el usuario diga cosas como:

* `muéstrame <funcionalidad>`
* `demo <funcionalidad>`
* `enséñame <funcionalidad>`
* `muestra <funcionalidad> funcionando`
* `cómo funciona <funcionalidad>`
* `demuestra que <funcionalidad> funciona`
* `muestra el endpoint funcionando`
* `muestra el cambio de OpenSpec funcionando`

Tratar esto como solicitudes de demostración, no solo de explicación.

No responder solo con un resumen de alto nivel si es posible una demo ejecutable o inspeccionable.

## Entradas

El usuario puede proporcionar:

* Nombre de cambio de OpenSpec, por ejemplo `product-catalog-management`
* Nombre de funcionalidad, por ejemplo `catálogo de productos`
* Endpoint, por ejemplo `GET /candidatos-producto`
* Ruta de frontend, por ejemplo `/candidatos-producto`
* Nombre de rama, por ejemplo `feature/product-catalog-management`
* Escenario específico de una spec
* Sin entrada explícita, apoyándose en el contexto de la sesión actual

Si no se proporciona una entrada explícita, inferir el cambio de OpenSpec activo actual solo cuando sea inequívoco.

Si el objetivo es ambiguo, pedir al usuario que elija.

No adivinar.

## Carga Selectiva de Contexto

Usar carga selectiva de contexto.

No leer todo el repositorio.

Preferir siempre el contexto mínimo necesario para demostrar el comportamiento solicitado.

### Para demos de cambio de OpenSpec

Leer:

```text
openspec/config.yaml
openspec/changes/<nombre-del-cambio>/proposal.md
openspec/changes/<nombre-del-cambio>/tasks.md
openspec/changes/<nombre-del-cambio>/specs/*/spec.md
```

Leer `design.md` solo si es necesario.

### Para demos de endpoint de backend

Leer:

```text
docs/api-spec.yml
docs/backend-standards.md
docs/data-model.md
```

Luego inspeccionar solo los archivos de backend relevantes si la implementación existe.

### Para demos de frontend

Leer:

```text
docs/frontend-standards.md
docs/api-spec.yml
```

Luego inspeccionar solo la ruta, componente, servicio, y archivos de test de frontend relevantes si la implementación existe.

### Para demos exclusivas de documentación

Leer:

```text
docs/base-standards.md
docs/documentation-standards.md
```

Luego inspeccionar los archivos de documentación relevantes.

No cargar docs de frontend para demos exclusivas de backend salvo que el impacto en frontend sea relevante.

No cargar docs de backend para demos exclusivas de frontend salvo que el comportamiento de API/backend sea relevante.

## Modos de Demostración

Elegir un modo según lo que exista.

### Modo A: Demo de Frontend Ejecutable

Usar esto cuando:

* Existe código de frontend.
* La ruta o componente relevante existe.
* La app local puede ejecutarse o ya está corriendo.
* La automatización de navegador está disponible o el usuario está viendo la app manualmente.

### Modo B: Demo de API de Backend Ejecutable

Usar esto cuando:

* Existe código de backend.
* El endpoint existe.
* La API local puede ejecutarse o ya está corriendo.
* La base de datos/estado requerido está disponible.

### Modo C: Demo Basada en Spec

Usar esto cuando:

* Existen artefactos de OpenSpec.
* La implementación todavía no existe.
* El usuario quiere entender cómo se supone que funciona la funcionalidad.

En este modo, demostrar el comportamiento esperado a partir de la spec, pero indicar claramente que no es una demo de implementación en vivo.

### Modo D: Recorrido de Código Basado en Evidencia

Usar esto cuando:

* El código existe pero no puede ejecutarse de forma segura.
* Los servicios requeridos no están disponibles.
* La automatización de navegador no está disponible.
* El usuario quiere un recorrido de cómo funciona la implementación.

En este modo, mostrar los archivos relevantes, el flujo, y el comportamiento en tiempo de ejecución esperado según la inspección del código.

## Flujo de Trabajo

### Paso 1: Resolver el Objetivo

Identificar:

* Cambio, funcionalidad, endpoint, ruta, o escenario objetivo.
* Si el objetivo es de backend, frontend, mixto, exclusivamente documentación, o exclusivamente spec.
* Qué evidencia está disponible:

  * Artefactos de OpenSpec
  * Spec de API
  * ruta/componente de frontend
  * endpoint/controlador/servicio de backend
  * tests
  * informes
  * app/API en ejecución

Si el objetivo es ambiguo, pedir al usuario que elija.

### Paso 2: Determinar si Puede Ejecutarse

Comprobar si existe implementación ejecutable.

No asumir que existe.

Si todavía no existe ninguna app de backend/frontend, informar:

```text
Todavía no existe código de aplicación ejecutable para esta funcionalidad. En su lugar, puedo demostrar el comportamiento previsto a partir de los artefactos de OpenSpec.
```

Si se necesitan comandos para iniciar servicios, no ejecutar comandos que modifiquen estado o de larga duración sin aprobación.

Ejemplos de comandos que requieren cuidado:

```bash
npm start
npm run dev
docker compose up
npx prisma migrate dev
npm install
npm ci
```

No instalar dependencias, ejecutar migraciones, iniciar Docker, ni modificar la base de datos salvo que el usuario lo apruebe.

### Paso 3: Camino de Demostración de Frontend

Usar este camino para demos de frontend o mixtas cuando existe código de frontend.

1. Identificar la ruta y el comportamiento esperado de la UI.
2. Confirmar los servicios locales requeridos:

   * servidor de frontend
   * API de backend si es necesario
   * base de datos si es necesario
3. Si la app no está corriendo, preguntar antes de iniciarla.
4. Usar automatización de navegador solo si está disponible en el entorno actual del agente.
5. Navegar a la ruta objetivo.
6. Demostrar cada escenario relevante de la spec:

   * la página carga
   * los datos aparecen
   * validación de formulario
   * búsqueda/filtro/orden
   * navegación
   * flujo de crear/actualizar/eliminar, cuando sea seguro
7. Después de cada acción significativa, verificar el resultado visible contra la spec.

No exponer coste de proveedor ni credenciales de API en demos de UI del dashboard.

Si la automatización de navegador no está disponible, proporcionar pasos de demo manual y resultados esperados.

### Paso 4: Camino de Demostración de API de Backend

Usar este camino para demos exclusivas de backend o mixtas cuando existe código de backend.

1. Identificar el/los endpoint(s) desde `docs/api-spec.yml`.
2. Identificar los payloads de ejemplo requeridos.
3. Confirmar si la API ya está corriendo.
4. Si la API no está corriendo, preguntar antes de iniciarla.
5. Usar comandos `curl` explícitos cuando los datos del entorno estén disponibles.
6. Enmascarar valores sensibles en la salida del chat.
7. Preferir peticiones de solo lectura cuando sea posible.
8. Para peticiones que cambian estado:

   * Explicar qué estado va a cambiar.
   * Pedir aprobación antes de ejecutar.
   * Restaurar/reiniciar el estado inmediatamente después de la demo cuando sea posible.
   * Confirmar el resultado de la restauración.

Estructura de ejemplo:

```bash
curl -X GET "http://localhost:3000/candidatos-producto" \
  -H "Content-Type: application/json"
```

No exponer costes de proveedor ni credenciales de API en la salida de demo de la API de admin.

### Paso 5: Camino de Demostración Basada en Spec

Usar este camino cuando la implementación todavía no existe.

Demostrar el comportamiento previsto a partir del cambio de OpenSpec.

Para cada escenario:

* Nombrar el requisito.
* Mostrar el comportamiento `WHEN / THEN`.
* Explicar qué comportamiento de frontend/backend/API lo probaría más adelante.
* Identificar qué test o comando curl debería existir una vez implementado.

Ejemplo:

```markdown
### Escenario: La variante de producto es la unidad publicada

Comportamiento de la spec:
- WHEN un admin crea un producto
- AND añade una o más variantes
- THEN cada variante define el SKU vendible, precio público, talla, color, y disponibilidad

Prueba a futuro:
- El test de API debería verificar que los productos sin variantes no pueden activarse.
- La demo de UI debería verificar que el admin gestiona tallas/colores a nivel de variante.
```

Etiquetar esto claramente como una demo de spec, no una demo en vivo de tiempo de ejecución.

### Paso 6: Recorrido de Código Basado en Evidencia

Usar este camino cuando el código existe pero no puede ejecutarse.

Mostrar:

* Archivos relevantes.
* Punto de entrada.
* Flujo de petición/UI.
* Aplicación de reglas de negocio.
* Validación.
* Persistencia o interacción con la API.
* Evidencia de tests si está disponible.

Mantenerlo enfocado.

No leer archivos no relacionados.

## Requisitos de Automatización de Navegador

Usar automatización de navegador solo cuando esté disponible en el entorno actual del agente.

No asumir que el MCP de navegador configurado en Cursor está disponible en Claude Code.

Antes de usar herramientas de navegador:

* Comprobar las instrucciones de las herramientas disponibles.
* Seguir el flujo de trabajo específico de snapshot/refresh de la herramienta si se requiere.
* Evitar reintentos ciegos repetidos.
* Si se bloquea, informar el bloqueante y la mejor siguiente acción.

Si la automatización de navegador no está disponible, proporcionar pasos manuales en su lugar.

## Requisitos de Demo de API

Usar comandos curl reales cuando sea posible.

No proporcionar pseudocódigo como si se hubiera ejecutado.

Para cada comando de API mostrado, aclarar si fue:

* Ejecutado
* Propuesto pero no ejecutado
* No ejecutable porque la app/API no está corriendo

Para comandos que cambian estado:

* Preferir datos de test.
* Preguntar antes de ejecutar.
* Restaurar el estado después de la demo.
* Informar el resultado de la restauración.

## Seguridad de Datos

Tener cuidado con los datos sensibles.

Nunca exponer en demos de dashboard/API:

* Costes de proveedor
* Credenciales de API (Shopify, Meta, TikTok, BigBuy, Claude)
* Payloads de investigación en bruto que contengan más que el subconjunto estructurado previsto
* Notas internas de proveedor
* Notas internas de cumplimiento
* Datos privados de cliente más allá de lo necesario para la demo

No crear, actualizar, ni eliminar registros sin confirmar el impacto.

No dejar datos de demo si existe un camino de restauración.

## Contrato de Finalización

Terminar siempre con un mensaje final de chat.

Usar este formato:

```markdown
## Demo de Spec Completada

**Objetivo**: `<spec/cambio/funcionalidad/endpoint/ruta>`
**Modo**: Frontend | API de Backend | Basada en spec | Recorrido de código | Mixto

### Qué se Demostró

- <paso/resultado>
- <paso/resultado>

### Resultado de Verificación

- <escenario>: Pasó | Falló | No ejecutable | No aplica
- <escenario>: Pasó | Falló | No ejecutable | No aplica

### Comandos Ejecutados

- `<comando>` — <resultado>
- Ninguno

### Restauración de Datos

- Restaurado | No necesario | No ejecutado | Falló: <razón>

### Bloqueantes

- Ninguno
- <bloqueante>

### Siguiente

- <próximo paso recomendado>
```

## Herramientas Externas

* GitHub: usar solo si la rama, PR, commit, o estado remoto es relevante para la demo.
* Context7: usar solo si está disponible en el entorno actual del agente y se necesita documentación oficial y actualizada.
* Jira: no usar salvo que el usuario lo pida explícitamente.
* Sentry: no usar salvo que la app esté desplegada, Sentry esté configurado, y el usuario pida explícitamente revisión de errores en tiempo de ejecución.
* Browser MCP: opcional; usar solo cuando esté disponible.
* Playwright MCP: opcional; usar solo cuando esté disponible y sea útil para demostración de frontend.

No requerir ningún MCP externo para este skill.

## Salvaguardas

* No implementar código.
* No editar archivos.
* No crear commits.
* No crear ramas.
* No hacer push a GitHub.
* No actualizar Jira, Sentry, GitHub, ni sistemas externos salvo que el usuario lo pida explícitamente.
* No iniciar servicios sin aprobación cuando eso cambia el estado local o puede ejecutarse indefinidamente.
* No instalar dependencias automáticamente.
* No ejecutar migraciones de base de datos automáticamente.
* No ejecutar comandos de Docker automáticamente.
* No crear/actualizar/eliminar registros sin explicar y obtener aprobación.
* No exponer coste de proveedor ni credenciales de API en demos del dashboard.
* No afirmar que una demo se ejecutó si solo fue descrita.
* No asumir que los MCPs de Cursor están disponibles en Claude Code.
* Mantener la demostración enfocada en la spec, funcionalidad, endpoint, o ruta solicitada.
