---

description: Estándares para construir y mantener clientes de integración con APIs externas en DropShop.
alwaysApply: true

---

# Estándares de Integraciones

El valor central de DropShop depende de datos externos reales. El playbook original que este proyecto reemplaza falló justo aquí — su agente "Atlas" inventaba cifras de ventas porque no tenía acceso real a APIs, y la calculadora de beneficio de su agente "Nova" ignoraba el IVA, las comisiones de la pasarela y el CPA. Este documento existe para asegurar que nuestra versión no repita ninguno de los dos errores.

## 1. APIs Externas en Alcance

| Cliente | Propósito | Notas |
|---|---|---|
| Shopify Admin API | Publicar/actualizar productos, leer pedidos | credenciales limitadas a una tienda por registro `Tienda` |
| Meta Ad Library API | Datos públicos de transparencia de anuncios para investigación de producto/creatividad | gratuita, oficial, sin gasto involucrado |
| Meta Marketing API | Crear/monitorizar campañas de anuncios, leer gasto | puede gastar dinero real — ver §4 |
| TikTok Creative Center | Investigación de tendencias/creatividades | datos de investigación de solo lectura |
| Google Trends (o cliente Node equivalente) | Señal de interés de búsqueda | datos de investigación de solo lectura |
| BigBuy API | Catálogo de proveedor, coste, stock, IVA | acceso confirmado — fuente de verdad de coste para el v1 |
| Spocket | Catálogo de proveedor, coste, stock | acceso por confirmar (API/feed/panel manual) — ver §1.1 |
| InnovaGoods | Catálogo de proveedor, coste, stock | acceso por confirmar |
| Alibaba Group | Catálogo de proveedor, coste, stock | acceso por confirmar |
| Zentrada | Catálogo de proveedor, coste, stock | acceso por confirmar |
| DP | Catálogo de proveedor, coste, stock | proveedor sin confirmar/expandir todavía — acceso por confirmar |
| Claude API | Generación de contenido (copy, guiones de anuncio) | no es una fuente de "datos del mundo real" — las salidas son contenido creativo, no hechos |

### 1.1 Proveedores de Catálogo (Multi-Proveedor)

DropShop debe soportar varios proveedores de catálogo, no solo BigBuy. Cada proveedor implementa el mismo contrato genérico `ClienteProveedor`:

```ts
interface ClienteProveedor {
  buscarProductos(termino: string): Promise<ProductoProveedorCandidato[]>;
}
```

* `nombreProveedor` en `ProductoProveedor` es un campo tipo-enum: `bigbuy` | `spocket` | `innovagoods` | `alibaba_group` | `zentrada` | `dp` (ver `docs/data-model.md`).
* Solo se implementa el cliente de un proveedor cuando su tipo de acceso (API real, feed CSV/XML, o panel manual) está confirmado. No asumir que un proveedor tiene API real solo porque está en esta lista.
* El servicio `servicioProductScout` nunca debe acoplarse a un proveedor concreto — siempre invoca la interfaz `ClienteProveedor`, nunca un cliente específico directamente.
* Un proveedor sin API real (solo feed CSV/XML o panel manual) sigue debiendo producir un `ProductoProveedor` con `obtenidoEn` real (momento de la importación/lectura del feed) — la regla de "Solo Datos Reales" aplica igual, no depende de que el acceso sea vía API HTTP.

## 2. Convenciones de Cliente

* Un módulo por API bajo `src/integrations/<proveedor>/`, exponiendo únicamente funciones tipadas — sin filtrar la forma del SDK/cliente HTTP subyacente a quien lo llama.
* Toda obtención de datos que se use en una decisión de negocio (puntuación de producto, margen, rendimiento de campaña) debe persistirse como una `SenalInvestigacion` o registro equivalente con: `fuente`, `obtenidoEn`, y el payload de respuesta en bruto (o un subconjunto estructurado fiel del mismo). Esto es lo que permite verificar más tarde la regla de "se requiere señal real" de `docs/base-standards.md` §4.
* Nunca sintetizar un valor de apariencia plausible cuando una llamada a la API falla o devuelve datos parciales. Mostrar el hueco (`null`, un estado tipado de "no disponible", o un error tipado lanzado) en lugar de estimar.
* Leer credenciales solo desde variables de entorno (ver `docs/development_guide.md`). Nunca escribirlas directamente en el código, nunca registrar tokens completos en logs.

## 3. Límites de Tasa y Reintentos

* Respetar los límites de tasa documentados por proveedor; implementar backoff exponencial con un número máximo de reintentos.
* Cachear las respuestas de investigación de solo lectura (Ad Library, TikTok, Trends, catálogo de BigBuy) durante un TTL razonable para evitar llamadas redundantes — pero guardar siempre el timestamp de obtención original, no el timestamp de lectura de la caché, en la `SenalInvestigacion`.
* No absorber silenciosamente un error de límite de tasa como "sin datos" — debe mostrarse como un estado de error distinguible de "la API devolvió cero resultados".

## 4. APIs con Capacidad de Gasto (Meta Marketing API)

* Por defecto, modo sandbox/dry-run. Un cambio de campaña o presupuesto que gastaría dinero real debe pasar por un flag explícito de modo en vivo que establezca una persona, nunca por defecto.
* Todo cambio de presupuesto en vivo debe poder trazarse hasta el registro `CampanaPublicitaria`/`CreatividadAnuncio` y la aprobación humana que lo autorizó (`docs/base-standards.md` §4).
* Aplicar las reglas de presupuesto de gasto mínimo y criterio de eliminación (ver `docs/base-standards.md` §4) en la capa de servicio antes de permitir que una campaña pase a un estado activo/en vivo — no depender solo de la UI del dashboard para evitar tests con presupuesto insuficiente.

## 5. API de Claude (Generación de Contenido)

* Las llamadas de generación de contenido no son "investigación" — no crear una `SenalInvestigacion` para ellas. Persistir la salida como un `ActivoContenido` vinculado al `CandidatoProducto` y a la versión de prompt/plantilla usada.
* Las plantillas de prompt para copy (rol "Pixel") y guiones de anuncio (rol "Voltio") viven como archivos versionados (p. ej. `src/integrations/claude/prompts/pixel.md`, `.../voltio.md`), no como strings inline, para que los cambios sean revisables y trazables vía `versionPrompt`.

## 6. Testing

* Los tests de contrato usan fixtures capturadas de respuestas reales de sandbox/producción, refrescadas periódicamente — no escribir a mano formas de respuesta asumidas de memoria de la documentación.
* Los tests unitarios de clientes de integración deben cubrir: éxito, error de límite de tasa, error de autenticación, y respuesta parcial/vacía — cada uno debe mapear a un resultado distinto que no fabrique datos.
