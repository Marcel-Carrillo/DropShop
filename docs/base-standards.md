---

description: Este documento contiene todas las reglas y guías de desarrollo para este proyecto, aplicables a todos los agentes de IA.
alwaysApply: true

---

## 1. Principios Fundamentales

* **Tareas pequeñas, una a la vez**: Trabajar siempre en pasos pequeños. Nunca avanzar más de un paso de implementación a la vez.
* **Desarrollo guiado por pruebas (TDD)**: Empezar con tests que fallen para la lógica de negocio nueva siempre que sea práctico.
* **Seguridad de tipos**: Todo el código de la aplicación debe estar tipado. Preferir TypeScript para el código de backend y frontend.
* **Nombres claros**: Usar nombres claros y descriptivos para variables, funciones, clases, módulos, campos de base de datos y contratos de API.
* **Cambios incrementales**: Preferir cambios pequeños, enfocados y revisables frente a modificaciones grandes.
* **Cuestionar suposiciones**: Identificar siempre reglas de negocio poco claras, suposiciones técnicas y dependencias ocultas.
* **Detección de patrones**: Detectar patrones de código repetidos y proponer refactorizaciones cuando sea útil.
* **Especificación primero**: Las reglas de negocio deben documentarse antes de la implementación cuando afecten a modelos de datos, flujos de trabajo, integraciones con APIs externas, investigación de producto, generación de contenido, campañas publicitarias o sincronización con la tienda.
* **Solo datos reales**: Nunca fabricar, estimar como si fuera real, ni alucinar datos que deberían provenir de una API externa (cifras de ventas, puntuaciones de tendencia, rendimiento de anuncios, stock del proveedor). Si una señal real no está disponible, el sistema debe indicarlo explícitamente en lugar de inventar una.

## 2. Estándares de Idioma

* **Español para todos los artefactos técnicos**: Todos los artefactos técnicos deben usar español, incluyendo:

  * Código
  * Variables
  * Funciones
  * Clases
  * Comentarios
  * Mensajes de error
  * Mensajes de log
  * Documentación
  * Documentación de API
  * Tablas y columnas de base de datos
  * Archivos de configuración
  * Scripts
  * Mensajes de commit de Git
  * Nombres y descripciones de tests

El usuario puede comunicarse en español, y los artefactos técnicos generados también deben permanecer en español a partir de ahora.

Excepción: las palabras clave y nombres de campo exigidos por un formato o estándar externo (por ejemplo, palabras reservadas de OpenAPI/YAML, nombres de propiedades HTTP, nombres de paquetes de librerías de terceros) se mantienen tal como los exige ese estándar, ya que no son texto de libre redacción.

## 3. Contexto del Proyecto

DropShop automatiza el flujo de trabajo de lanzar y operar tiendas de dropshipping para productos virales y vendibles, usando Shopify como plataforma de tienda y checkout, y anuncios de pago en redes sociales (empezando por Meta Ads) para la adquisición de clientes.

Este repositorio **no** es la tienda online en sí. Shopify es la tienda de cara al cliente y el checkout. Este repositorio construye los "trabajadores de IA" internos y el backend/dashboard de operaciones que están detrás de Shopify:

* **product-scout**: investiga candidatos de productos virales/vendibles usando datos externos reales (Meta Ad Library API, TikTok Creative Center, Google Trends), cruzados con el catálogo de proveedores y márgenes (BigBuy, Spocket, InnovaGoods, Alibaba Group, Zentrada, DP — ver `docs/integrations-standards.md` §1 para el estado de acceso de cada uno).
* **content-generator**: genera copys de producto, ofertas y guiones de vídeo publicitario mediante la API de Claude (los roles de prompt "Pixel" y "Voltio" del playbook original), vinculados a un candidato de producto específico.
* **store-sync**: publica productos aprobados en la tienda Shopify en producción a través de la Shopify Admin API.
* **admin dashboard**: interfaz React de uso interno para revisar candidatos de producto, contenido generado, campañas y gasto — no es un sitio de cara al cliente.

El modelo operativo inicial es automatización con validación manual:

* product-scout muestra candidatos; una persona decide cuáles avanzan.
* content-generator produce borradores; una persona los aprueba antes de publicarlos o de gastar presupuesto publicitario.
* Las campañas de anuncios se crean y monitorizan con revisión humana en cada compromiso de presupuesto; la puja/escalado totalmente automatizado es un paso futuro, no la primera versión.
* El sistema debe mantenerse lo suficientemente flexible para soportar futuros nichos, proveedores adicionales más allá de los ya conocidos (BigBuy, Spocket, InnovaGoods, Alibaba Group, Zentrada, DP), plataformas de anuncios adicionales más allá de Meta, y la eventual automatización de las validaciones actualmente manuales.

El sistema debe diseñarse con flexibilidad respecto a:

* Nichos
* Candidatos de producto
* Señales de investigación (fuente, timestamp, payload en bruto)
* Productos y costes de proveedores
* Productos de la tienda (sincronizados con Shopify)
* Activos de contenido (copys, guiones de anuncios)
* Campañas de anuncios, creatividades publicitarias, registros de gasto en anuncios
* Tiendas (conexiones con Shopify)

## 4. Reglas de Negocio

* Un `ProductCandidate` debe estar siempre respaldado por al menos una `ResearchSignal` real (una respuesta de API obtenida, con timestamp y fuente atribuida). Ningún candidato puede llevar cifras de ventas inventadas, puntuaciones de tendencia inventadas, ni números de rendimiento inventados.
* La viabilidad del producto debe juzgarse según el **margen neto**: coste del proveedor + IVA + comisión de la pasarela de pago + CPA estimado, nunca según el margen bruto en solitario. Esto lo aplica el agente `growth-strategy-analyst` y está documentado en `docs/data-model.md`.
* El presupuesto publicitario debe concentrarse, no diluirse: un test debe gastar al menos ~3-4x el CPA estimado por creatividad/audiencia, con un mínimo práctico de entre 50 y 75€ por test, antes de tomar una decisión de matar/mantener. No recomendar ni modelar presupuestos diarios reducidos (p. ej. 5€/día) como estrategia de test válida.
* Criterio de eliminación: si una creatividad alcanza 50€ de gasto con cero eventos de "añadir al carrito", debe marcarse para eliminación.
* Los costes de proveedor, las credenciales de proveedor y las referencias en bruto del proveedor nunca deben exponerse en ninguna vista de dashboard o respuesta de API que pudiera compartirse fuera del equipo interno.
* Los tokens de la Shopify Admin API y las credenciales de las APIs de Meta/TikTok/BigBuy/Claude nunca deben registrarse en logs, incluirse en commits, ni devolverse en respuestas de API.
* Un producto no debe publicarse en la tienda Shopify en producción, y una campaña no debe activarse con gasto real, sin un paso explícito de aprobación humana registrado en el sistema.
* El contenido generado (`ContentAsset`) siempre debe referenciar qué `ProductCandidate` y qué versión de prompt/plantilla lo produjo, para trazabilidad.
* El sistema debe estar preparado para la futura automatización de proveedores, plataformas de anuncios adicionales y una validación manual reducida, pero la primera versión prioriza el control manual sobre la automatización prematura.

## 5. Marcado de Tareas Completadas en Tiempo Real Basado en Evidencia

Al implementar tareas de cualquier archivo `tasks.md`, los agentes DEBEN marcar cada subtarea como `[x]` inmediatamente después de completarla y verificarla.

Una tarea no está completa cuando el agente cree que está implementada.
Una tarea solo está completa cuando existe evidencia objetiva de que la implementación existe y funciona, según las reglas de evidencia de la Sección 6 (Puerta de Verificación Obligatoria).

Secuencia requerida:

1. Completar la subtarea.
2. Verificar la subtarea con evidencia concreta (ver Sección 6 para qué cuenta como evidencia válida/inválida).
3. Registrar la evidencia en la respuesta.
4. Editar `tasks.md` en disco y cambiar `- [ ]` por `- [x]`.
5. Pasar a la siguiente subtarea.

Si la verificación falla, no está disponible o es inconclusa, la tarea DEBE permanecer sin marcar.
Nunca marcar una tarea como `[x]` basándose solo en intención, suposición o implementación parcial.

Si la sesión se interrumpe, `tasks.md` debe reflejar con precisión solo el trabajo verificado como completado.

## 6. Puerta de Verificación Obligatoria

Antes de afirmar que cualquier tarea, funcionalidad, corrección de bug, despliegue o paso de PR está completo, los agentes deben aportar evidencia de verificación.

Evidencia válida incluye al menos una de las siguientes:

* Un test unitario/de integración/E2E que pase.
* La salida exitosa de un comando.
* Una respuesta exitosa de curl/API.
* Una ruta de archivo y números de línea que muestren la implementación.
* Una captura de Playwright o verificación en navegador para comportamiento de UI.
* Una consulta a base de datos que demuestre el estado persistido esperado.
* Para código de integración: una llamada real (sandbox o real con límite de tasa) a la API externa que muestre la forma real de la respuesta, no una suposición simulada de la misma.

Evidencia inválida:

* "Implementado."
* "Hecho."
* "Parece correcto."
* "Debería funcionar."
* "El código ha sido actualizado."
* Cualquier afirmación sin rutas de archivo, salida de comandos, tests o verificación en tiempo de ejecución.

Para cada elemento completado, la respuesta debe incluir:

* Qué se cambió.
* Dónde se cambió.
* Cómo se verificó.
* El comando/test/verificación usado.
* El resultado de esa verificación.

Las afirmaciones de finalización sin evidencia están prohibidas.

## 7. Reglas de Git, Ramas, Commits y PRs

Los agentes deben verificar el estado de git antes de cualquier operación de commit, PR, merge, archivado o despliegue.

Antes de hacer commit, los agentes deben ejecutar e informar:

* `git status`
* `git branch --show-current`
* `git diff --stat`
* `git diff --cached --stat` cuando corresponda

Reglas de commit:

* Cargar y seguir siempre el `SKILL.md` de commit requerido antes de hacer commit.
* Nunca hacer commit directamente con comandos git en crudo salvo que el skill de commit lo permita explícitamente.
* Nunca incluir cambios no relacionados en un commit.
* Nunca incluir secretos, credenciales, archivos `.env`, logs locales, artefactos de build ni archivos temporales. Esto es especialmente crítico aquí: las claves de API de Shopify, Meta, TikTok, BigBuy y Claude nunca deben llegar a un commit.
* Los mensajes de commit deben estar en español.

Reglas de ramas:

* El trabajo de nuevas funcionalidades debe hacerse en una rama de feature.
* Las PRs de feature deben apuntar a `develop`, no a `master`.
* Los commits de archivado deben hacerse en `develop`, no en la rama de feature.
* Antes de crear una PR, comprobar si ya existe una PR para la misma rama.
* Nunca crear PRs duplicadas.

Antes de crear una PR, los agentes deben verificar:

* Rama de origen correcta.
* Rama de destino correcta.
* Que no exista una PR duplicada.
* Que los tests hayan pasado.
* Que las tareas de OpenSpec estén verificadas y marcadas.
* Que la documentación requerida se haya actualizado.

## 8. Gestión de Entornos y Secretos

Este proyecto se integra con múltiples APIs externas con credenciales. Hasta que se decida un entorno de despliegue, tratar todos los entornos como local/dev.

* Credenciales externas requeridas (ver `docs/development_guide.md` para la lista actual): Shopify Admin API, Meta Marketing API + Ad Library API, TikTok Creative Center, BigBuy API, Claude API.
* Todas las credenciales deben leerse desde variables de entorno, nunca escritas directamente en el código.
* Los archivos `.env` nunca deben incluirse en un commit; solo `.env.example` con valores de ejemplo.
* Nunca registrar tokens de API completos, ni siquiera en nivel debug.
* Las credenciales de plataformas de anuncios que puedan gastar dinero real (Meta Marketing API) deben usar por defecto un modo sandbox/dry-run salvo que un humano lo cambie explícitamente a gasto real.
* El entorno de despliegue (proveedor cloud, hosting) todavía no está decidido — no asumir AWS, ni ningún otro proveedor, sin aprobación explícita del usuario. Cuando se elija un entorno de despliegue, esta sección debe actualizarse con las verificaciones previas equivalentes usadas en el proyecto ProyectoPrueba (cuenta, región, variables de entorno, health checks).

## 9. Verificación Previa de Sesión para Tareas Grandes

Para tareas grandes que impliquen implementación, despliegue, GitHub, Jira, Shopify, Meta Ads o credenciales de APIs externas, los agentes deben ejecutar una verificación previa antes de editar código.

La verificación previa debe comprobar:

* Rama actual de git.
* Estado del árbol de trabajo.
* Rama de destino.
* Autenticación de GitHub CLI.
* Disponibilidad de los servidores MCP requeridos.
* Variables de entorno requeridas para las APIs externas que toca la tarea.
* Archivos de documentación relevantes a cargar.
* Archivos de skills relevantes a cargar.
* Comandos de test disponibles para el área afectada.

Los agentes deben informar de los bloqueos antes de modificar archivos.

## 10. Estándares Específicos

Para estándares y guías detalladas específicas de diferentes áreas del proyecto, consultar:

* [Estándares de Backend](./backend-standards.md)
* [Estándares de Frontend](./frontend-standards.md)
* [Estándares de Integraciones](./integrations-standards.md)
* [Estándares de Documentación](./documentation-standards.md)
* [Modelo de Datos](./data-model.md)
* [Especificación de la API](./api-spec.yml)
* [Guía de Desarrollo](./development_guide.md)
* [Pasos Obligatorios de Tareas de OpenSpec](./openspec-tasks-mandatory-steps.md)

## 11. Eficiencia de Tokens y Carga Selectiva de Contexto

Los agentes deben minimizar la carga innecesaria de contexto.

* No leer todos los archivos de documentación por defecto.
* Empezar siempre con `docs/base-standards.md`.
* Cargar documentación adicional solo cuando sea relevante para la tarea solicitada.

Para tareas exclusivamente de backend (servicios, jobs, repositorios, API de admin), leer solo:

* `docs/base-standards.md`
* `docs/backend-standards.md`
* `docs/data-model.md`
* `docs/api-spec.yml`
* `docs/openspec-tasks-mandatory-steps.md`
* `ai-specs/agents/backend-developer.md`

Para tareas de integración con APIs externas (clientes de Shopify, Meta, TikTok, BigBuy, Claude API), leer solo:

* `docs/base-standards.md`
* `docs/integrations-standards.md`
* `docs/data-model.md`
* `docs/openspec-tasks-mandatory-steps.md`
* `ai-specs/agents/integrations-developer.md`

Para tareas exclusivamente de frontend (dashboard de admin), leer solo:

* `docs/base-standards.md`
* `docs/frontend-standards.md`
* `docs/api-spec.yml`
* `docs/openspec-tasks-mandatory-steps.md`
* `ai-specs/agents/frontend-developer.md`

Para tareas exclusivamente de documentación, leer solo:

* `docs/base-standards.md`
* `docs/documentation-standards.md`
* Los documentos que se están actualizando.

Para estrategia de crecimiento, viabilidad de nicho/producto o análisis de presupuesto publicitario, leer solo:

* `docs/base-standards.md`
* `docs/data-model.md`
* `ai-specs/agents/growth-strategy-analyst.md`

Reglas adicionales de carga de contexto:

* No cargar estándares de frontend para trabajo exclusivo de backend/integraciones salvo que el cambio requiera análisis de impacto en el dashboard.
* No cargar estándares de backend para trabajo exclusivo de frontend salvo que el cambio requiera cambios en la API.
* Cargar documentación de varias áreas solo cuando el cambio solicitado afecte explícitamente a varias áreas.
* Cuando un documento sea grande, leer solo las secciones directamente relevantes para la tarea actual siempre que la herramienta o el entorno permitan lectura parcial.

## 12. Agentes del Proyecto

Para el comportamiento específico de los agentes de IA, consultar:

* [Agente Backend Developer](../ai-specs/agents/backend-developer.md)
* [Agente Frontend Developer](../ai-specs/agents/frontend-developer.md)
* [Agente Integrations Developer](../ai-specs/agents/integrations-developer.md)
* [Agente Growth Strategy Analyst](../ai-specs/agents/growth-strategy-analyst.md)

Usar el agente correspondiente según el tipo de trabajo:

* Cambios de servicio/job/repositorio de backend: usar `backend-developer.md`
* Cambios en el dashboard de admin: usar `frontend-developer.md`
* Cambios de integración con APIs externas (Shopify, Meta, TikTok, BigBuy, Claude API): usar `integrations-developer.md`
* Viabilidad de nicho/producto, análisis de margen, estrategia de presupuesto publicitario: usar `growth-strategy-analyst.md`

## 13. Skills del Proyecto

* Los skills viven en `ai-specs/skills`.
* Cuando una solicitud coincida con un skill, cargar y seguir automáticamente el `SKILL.md` correspondiente antes de continuar.
* Cargar también cualquier archivo referenciado en la carpeta del skill cuando el skill lo requiera.
* No modificar skills salvo que el usuario pida explícitamente una actualización de flujo de trabajo o de skill.

Reglas obligatorias de carga de skills:

* Antes de cualquier tarea grande que implique implementación, despliegue, GitHub, Jira o credenciales de APIs externas, los agentes DEBEN cargar y seguir `ai-specs/skills/preflight/SKILL.md`.
* Antes de marcar cualquier tarea de OpenSpec de un archivo `tasks.md` como completada, los agentes DEBEN cargar y seguir `ai-specs/skills/openspec-verify/SKILL.md`.
* Antes de cualquier commit, los agentes DEBEN cargar y seguir el skill de commit requerido de `ai-specs/skills`.
* Si aplican varios skills a la misma solicitud, los agentes DEBEN cargar todos los skills relevantes antes de editar código.
* Los agentes deben mencionar qué skills se cargaron antes de empezar la implementación.

## 14. Portabilidad Multi-Agente

* Mantener los artefactos de IA reutilizables en `ai-specs` como fuente canónica.
* Las rutas específicas de cada agente como `.claude`, `.cursor`, `.codex` y `.gemini` deben referenciar los archivos canónicos siempre que sea posible.
* Cada vez que un archivo se renombre, mueva o elimine, verificar que las referencias relacionadas sigan siendo válidas.

## 15. Actualizaciones Obligatorias de Especificación

Cuando aparezca un nuevo cambio de negocio o técnico después de que la implementación haya comenzado, los agentes deben actualizar los artefactos de especificación relevantes antes de cambiar código.

Orden requerido:

1. Actualizar los requisitos, escenarios, tareas, modelos de datos o contratos de API afectados.
2. Implementar solo después de que la especificación refleje la nueva solicitud.
3. Verificar la implementación contra la especificación actualizada.
4. No aplicar correcciones directas solo en código cuando el cambio afecte a comportamiento de negocio documentado.

## 16. Requisitos de Actualización de Documentación

Los agentes deben actualizar la documentación relevante siempre que los cambios de implementación afecten al comportamiento documentado.

Actualizaciones de documentación requeridas:

* Actualizar `docs/data-model.md` cuando cambien entidades, campos, relaciones, validaciones o reglas de persistencia.
* Actualizar `docs/api-spec.yml` cuando cambien endpoints, cuerpos de petición, cuerpos de respuesta, esquemas, códigos de estado o formatos de error.
* Actualizar `docs/backend-standards.md` cuando cambien la arquitectura de backend, dependencias, testing, base de datos o convenciones de despliegue.
* Actualizar `docs/frontend-standards.md` cuando cambien la arquitectura del dashboard, componentes, rutas, servicios o convenciones de testing.
* Actualizar `docs/integrations-standards.md` cuando cambien la autenticación de APIs externas, el manejo de rate-limit o las reglas de integridad de datos.
* Actualizar `docs/development_guide.md` cuando cambien la configuración inicial, las variables de entorno o los comandos de test.
* Actualizar `docs/documentation-standards.md` cuando cambien el flujo de trabajo de documentación o los procesos de actualización de reglas de IA.

## 17. Reglas de Aprobación

Los agentes no deben cambiar lo siguiente sin aprobación explícita del usuario:

* Stack tecnológico
* Arquitectura
* Estructura de carpetas
* Motor de base de datos
* Estilo de API
* Framework de testing
* Modelo de despliegue
* Modelo de negocio
* Validaciones manuales antes de publicar productos o gastar presupuesto publicitario
* Reglas de documentación
* Reglas de agentes de IA
* Reglas del flujo de trabajo de OpenSpec

Ante la duda, preguntar antes de cambiar.
