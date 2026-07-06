---

description: Estándares y buenas prácticas para la documentación técnica de este proyecto, incluyendo estructura de la documentación, procesos de actualización y reglas de idioma.
alwaysApply: true

---

# Reglas y Patrones para Documentación y AI Specs

## Introducción

La documentación técnica aplica a toda la documentación relacionada con el proyecto, como el modelo de datos, el README, las especificaciones de API, los estándares de backend/frontend/integraciones, las guías de desarrollo, y otros documentos Markdown que describen cómo está estructurado el proyecto, cómo se ejecuta y cómo opera.

AI specs se refiere a los documentos que explican cómo deben comportarse, documentar, planificar, programar, revisar y colaborar los agentes de IA dentro de este proyecto. Esto incluye acuerdos de equipo, estándares, convenciones, reglas de agentes, skills del proyecto e instrucciones de flujo de trabajo.

Este proyecto automatiza las operaciones de tiendas de dropshipping (investigación de producto, generación de contenido, publicación en Shopify, gestión de campañas de anuncios) alrededor de una tienda Shopify. No es en sí misma una tienda de cara al cliente. La documentación debe preservar este contexto de negocio de forma consistente en todos los archivos del proyecto.

## Reglas Generales

* ESCRIBIR SIEMPRE EN ESPAÑOL, incluyendo comentarios y cualquier explicación en los archivos.
* Esto aplica tanto a la creación de documentación nueva como a la actualización de la existente.
* Esto también aplica a la documentación dentro del código, incluyendo comentarios, explicaciones de funciones, descripciones de campos, descripciones de API, mensajes de error, logs y descripciones de tests.
* La conversación de cara al usuario puede darse en español, y los artefactos técnicos también deben permanecer en español a partir de ahora.
* No modificar reglas del proyecto, estándares, tecnologías, arquitectura ni supuestos de flujo de trabajo sin aprobación explícita del usuario.
* Al adaptar plantillas de ejemplo, preservar la estructura existente en la medida de lo posible y cambiar solo lo necesario para este proyecto.

## Documentación Técnica

Antes de hacer cualquier commit o git push, o cuando se pida documentar un commit, SIEMPRE hay que revisar qué documentación técnica debe actualizarse.

Al actualizar documentación, se debe:

1. Revisar todos los cambios recientes en el código.
2. Identificar qué archivos de documentación necesitan actualización según los cambios. Algunos ejemplos claros:

   * Para cambios en el modelo de datos: actualizar `data-model.md`.
   * Para cambios en la API: actualizar `api-spec.yml`.
   * Para cambios en arquitectura de backend, jobs, base de datos o scripts: actualizar `backend-standards.md`.
   * Para patrones de UI del dashboard de admin, enrutado o estándares de componentes: actualizar `frontend-standards.md`.
   * Para autenticación de APIs externas, manejo de límites de tasa o reglas de integridad de datos: actualizar `integrations-standards.md`.
   * Para cambios en el flujo de trabajo de documentación o reglas de IA: actualizar `documentation-standards.md`, `base-standards.md`, o el archivo de spec de IA relevante.
3. Actualizar cada archivo de documentación afectado en español, manteniendo consistencia con la documentación existente.
4. Asegurar que toda la documentación esté correctamente formateada y siga la estructura establecida.
5. Verificar que todos los cambios se reflejen con precisión en la documentación.
6. Informar qué archivos se actualizaron y qué cambios se hicieron.

## Reglas de Documentación de Dominio

La documentación debe reflejar de forma consistente el modelo de negocio del proyecto.

Los siguientes conceptos deben documentarse de forma clara y consistente:

* Nichos y candidatos de producto
* Señales de investigación (fuente, timestamp, sin datos fabricados)
* Productos y costes de proveedor (BigBuy, Spocket, InnovaGoods, Alibaba Group, Zentrada, DP)
* Tiendas y productos de tienda (Shopify)
* Activos de contenido (copy, guiones de anuncio)
* Campañas de anuncios, creatividades de anuncio, registros de gasto en anuncios
* Validaciones manuales de aprobación antes de publicar en Shopify o gastar en anuncios en vivo

Las siguientes reglas de negocio deben permanecer visibles en la documentación relevante:

* Un candidato de producto siempre debe estar respaldado por señales de investigación reales — nunca datos fabricados.
* La viabilidad de producto se juzga según el margen neto (coste de proveedor + IVA + comisión de pasarela + CPA), nunca según el margen bruto en solitario.
* El presupuesto publicitario debe concentrarse según las reglas de gasto mínimo y criterio de eliminación, nunca diluirse en presupuestos diarios reducidos.
* Publicar en Shopify o activar gasto publicitario en vivo requiere una aprobación humana registrada.
* Los costes y credenciales de proveedor nunca deben exponerse fuera del equipo interno.

## Documentación del Modelo de Datos

Cuando cambie el modelo de datos, actualizar `docs/data-model.md`.

Las actualizaciones requeridas incluyen:

* Añadir, eliminar o renombrar entidades o campos.
* Cambiar reglas de validación.
* Cambiar relaciones.
* Cambiar valores de estado.
* Cambiar reglas de negocio relacionadas con la persistencia.

## Documentación de la API

Cuando cambien los endpoints de la API de admin, los cuerpos de petición, los cuerpos de respuesta, los códigos de estado, los esquemas o los formatos de error, actualizar `docs/api-spec.yml`.

La especificación OpenAPI debe permanecer alineada con las rutas y controladores de Express implementados.

## Documentación de README y Configuración Inicial

Actualizar el README o `docs/development_guide.md` cuando los cambios afecten a:

* Pasos de instalación.
* Variables de entorno (especialmente nuevas credenciales de APIs externas).
* Comandos de desarrollo local.
* Configuración de la base de datos.
* Comandos de testing.

La documentación debe permitir que un nuevo desarrollador o agente de IA entienda cómo ejecutar, testear y trabajar con el proyecto.

## AI Specs

Esta regla establece un proceso obligatorio para que la IA:

* Aprenda del feedback, la guía y las sugerencias del usuario durante las interacciones.
* Identifique oportunidades para mejorar las reglas de desarrollo existentes en base a este aprendizaje.
* Mantenga la asistencia de la IA alineada con las necesidades cambiantes del proyecto y las expectativas del usuario.
* Incorpore el feedback del usuario al marco operativo de la IA para maximizar su valor.
* Evite cambiar reglas del proyecto sin aprobación explícita.

La IA DEBE analizar activamente todas las interacciones del usuario en busca de este tipo de oportunidades de aprendizaje, no solo esperar pasivamente feedback directo, para refinar proactivamente su comprensión y las mejores prácticas del proyecto.

Sin embargo, la IA NO DEBE modificar directamente reglas, estándares, supuestos del proyecto, tecnologías, arquitectura o flujos de trabajo sin aprobación explícita del usuario.

## Proceso de Actualización de Reglas

Cuando el feedback del usuario sugiera que una regla o estándar debería cambiar, la IA debe seguir este proceso:

1. Identificar el feedback o corrección específica del usuario.
2. Identificar el archivo o sección afectada.
3. Explicar claramente el cambio propuesto.
4. Pedir aprobación explícita del usuario antes de aplicar el cambio.
5. Aplicar solo el cambio aprobado.
6. Confirmar qué se cambió después de la implementación.

## Errores Comunes y Antipatrones a Evitar por la IA

* **Saltarse el proceso de aprobación:** Aplicar modificaciones de reglas sin obtener primero revisión y aprobación explícita del usuario.
* **Propuestas sin vínculo:** Proponer cambios de reglas sin conectarlos claramente con el feedback específico del usuario o los aprendizajes obtenidos de la interacción.
* **Modificaciones imprecisas:** Sugerir modificaciones sin identificar con precisión qué regla o secciones específicas de una regla deben cambiarse.
* **Feedback no atendido:** No iniciar el proceso de aprendizaje y revisión cuando el usuario aporta feedback relevante que podría mejorar las reglas.
* **Ampliación de alcance no solicitada:** Actualizar varias reglas no relacionadas simultáneamente o hacer cambios que exceden el alcance del feedback recibido.
* **Cambios de reglas no solicitados:** Modificar reglas proactivamente cuando no hay una conexión directa con el feedback del usuario o una oportunidad de aprendizaje.
* **Falta de confirmación de actualización:** No notificar al usuario después de que una modificación de regla se haya implementado con éxito tras su aprobación.
* **Deriva tecnológica:** Sustituir el stack tecnológico acordado sin aprobación del usuario.
* **Deriva de arquitectura:** Cambiar la arquitectura o estructura de carpetas acordada sin aprobación del usuario.
* **Deriva de contexto de negocio:** Olvidar que este repositorio es el backend/dashboard de operaciones detrás de una tienda Shopify, no la tienda en sí, y que las validaciones manuales de aprobación son una restricción deliberada de la v1, no un vacío que automatizar silenciosamente.
* **Deriva de documentación:** Actualizar código, contratos de API o modelos de datos sin actualizar la documentación correspondiente.
