## Contexto

El proyecto Node ya está scaffoldeado en `backend/` (package.json, tsconfig, Prisma, Jest, ESLint — ver `docs/development_guide.md`), pero todavía no existen clientes de integración, servicios, ni modelos de negocio dentro de `backend/src/`. `product-scout` es el primer pipeline que se implementa, así que este diseño también fija el patrón de capas (cliente de integración → servicio → repositorio) que `content-generator` y `store-sync` reutilizarán después.

El pipeline debe combinar fuentes externas de solo lectura:

- **Meta Ad Library API** — transparencia de anuncios (gratuita, oficial).
- **TikTok Creative Center** — tendencias/creatividades.
- **Google Trends** — interés de búsqueda (sin API oficial; se necesita un cliente Node no oficial).
- **Catálogo de proveedor** — DropShop debe soportar 6 proveedores conocidos: BigBuy, Spocket, InnovaGoods, Alibaba Group, Zentrada, y DP. Solo BigBuy tiene acceso confirmado (API tipo Admin, con catálogo/coste/IVA/stock); el resto están pendientes de confirmar si el acceso es API, feed CSV/XML, o panel manual.

Ninguna de estas fuentes puede gastar dinero, a diferencia de la Meta Marketing API (fuera de alcance de este cambio).

## Objetivos / No-Objetivos

**Objetivos:**

- Persistir `CandidatoProducto` únicamente cuando exista al menos una `SenalInvestigacion` real vinculada.
- Calcular `margenNetoEstimado` con una única función compartida y reutilizable por futuros cambios (`content-generator`, `growth-strategy-analyst`).
- Exponer los tres endpoints de admin ya definidos en `docs/api-spec.yml` para `/candidatos-producto`.
- Dejar el esquema de Prisma y los clientes de integración en un estado que `content-generator` y `store-sync` puedan construir encima sin refactor.
- Definir un contrato `ClienteProveedor` genérico para que `servicioProductScout` nunca se acople a BigBuy (ni a ningún otro proveedor) directamente, de forma que añadir Spocket/InnovaGoods/Alibaba Group/Zentrada/DP más adelante sea implementar un módulo nuevo, no refactorizar el servicio.

**No-Objetivos:**

- No se decide en este cambio el algoritmo de puntuación/ranking de candidatos más allá de un umbral simple de margen neto positivo; el scoring avanzado queda para `growth-strategy-analyst` en un cambio posterior.
- No se implementa reintento/backoff avanzado más allá de lo mínimo descrito en `docs/integrations-standards.md` §3.
- No se decide el proveedor de despliegue ni la infraestructura de jobs programados (`docs/development_guide.md` sigue "por definir").
- No se implementan los clientes de Spocket, InnovaGoods, Alibaba Group, Zentrada, ni DP — su acceso no está confirmado (ver Preguntas Abiertas). Este cambio solo implementa `bigbuy` como primera implementación concreta del contrato `ClienteProveedor`.

## Decisiones

1. **Un módulo de integración por proveedor, sin SDK filtrado.** `backend/src/integrations/metaAdLibrary/`, `tiktokCreativeCenter/`, `googleTrends/`, `bigbuy/`, cada uno exponiendo solo funciones tipadas (`buscarSenales(nicho): Promise<SenalCruda[]>`, etc.), nunca el objeto de respuesta HTTP crudo. Los proveedores de catálogo (`bigbuy/` y, en el futuro, `spocket/`, `innovagoods/`, `alibabaGroup/`, `zentrada/`, `dp/`) además implementan el contrato compartido `ClienteProveedor` definido en `backend/src/integrations/tipos/clienteProveedor.ts` (ver decisión 4). Alternativa descartada: un cliente genérico único con adaptadores para todo (búsqueda de señales + catálogo) — se descarta porque diluye la trazabilidad por proveedor que exige `docs/integrations-standards.md` §2; en su lugar, solo los clientes de catálogo comparten un contrato común, porque son intercambiables entre sí (todos resuelven "coste + stock de un producto"), mientras que Meta/TikTok/Trends no lo son entre sí.

2. **Google Trends vía librería Node no oficial** (p. ej. `google-trends-api` en npm), documentando explícitamente que no hay API oficial y que el cliente puede romperse si Google cambia el scraping interno. Alternativa descartada: omitir Google Trends del v1 — se mantiene porque el playbook original ya lo usaba como señal de validación cruzada y su ausencia debilitaría `SenalInvestigacion.fuente = google_trends`.

3. **Función de margen neto única y compartida**: `backend/src/services/margenNeto.ts`, exporta `calcularMargenNeto({ precioVenta, precioCoste, tasaIva, comisionPasarela, cpaEstimado })`. Ninguna otra parte del código puede reimplementar este cálculo. Alternativa descartada: calcular el margen inline dentro de `servicioProductScout.ts` — se descarta porque `docs/backend-standards.md` §3 exige una función compartida no duplicable, precisamente para no repetir el error de "Nova".

4. **Emparejamiento vía contrato `ClienteProveedor` genérico**, no acoplado a BigBuy:

   ```ts
   interface ClienteProveedor {
     buscarProductos(termino: string): Promise<ProductoProveedorCandidato[]>;
   }
   ```

   `servicioProductScout` recibe una lista de instancias `ClienteProveedor` (una por proveedor activo) y las invoca todas para un mismo `CandidatoProducto`, sin saber si detrás hay BigBuy, Spocket, o cualquier otro. En este cambio, la lista activa contiene solo la implementación de `bigbuy` (única con acceso confirmado); añadir un proveedor nuevo más adelante es agregar su módulo a la lista, no tocar el servicio. El emparejamiento en sí usa búsqueda por palabra clave del nombre de producto, devolviendo el/los `ProductoProveedor` candidatos con mayor similitud; si ningún proveedor activo devuelve un resultado, el `CandidatoProducto` se persiste igualmente pero sin `ProductoProveedor` vinculado y `margenNetoEstimado` queda `null` (nunca fabricado). Alternativa descartada: acoplar `servicioProductScout` directamente al cliente de BigBuy y refactorizar cuando se añadan proveedores — se descarta porque el usuario ya confirmó que se soportarán 6 proveedores, así que diseñar el acoplamiento genérico ahora es más barato que refactorizar después. Ver Preguntas Abiertas sobre si el emparejamiento automático es aceptable o si hace falta selección manual.

5. **Aprobación como endpoint explícito** (`POST /candidatos-producto/{id}/aprobar`): rechaza con `409` si no hay `SenalInvestigacion` o si `margenNetoEstimado` es `null`, conforme a `docs/api-spec.yml`. No existe ninguna vía alternativa (batch, cron, umbral automático) para pasar `estado` a `aprobado` en este cambio.

6. **Persistencia de `SenalInvestigacion` en cada fetch**, no solo cuando el resultado es "positivo" — incluso una búsqueda sin coincidencias en el catálogo de proveedor o sin anuncios activos en Meta Ad Library se registra como señal con su payload, para que `docs/base-standards.md` §1 (Solo Datos Reales) sea auditable después.

## Riesgos / Compensaciones

- **[Riesgo]** El cliente no oficial de Google Trends puede romperse sin aviso (no hay SLA). → **Mitigación**: aislar toda la lógica de scraping en `backend/src/integrations/googleTrends/`, con un test de contrato que se ejecute manualmente antes de cada release, y degradar con gracia (`SenalInvestigacion` marcada como no disponible) en vez de fallar todo el pipeline.
- **[Riesgo]** Los límites de tasa de Meta Ad Library y TikTok Creative Center son estrictos y mal documentados. → **Mitigación**: backoff exponencial con tope de reintentos (`docs/integrations-standards.md` §3) y caché de lectura con TTL, guardando siempre el `fetchedAt` real, no el de lectura de caché.
- **[Riesgo]** El emparejamiento automático por palabra clave con el catálogo de proveedor puede producir falsos positivos (producto equivocado con el mismo nombre genérico). → **Mitigación**: en v1, el emparejamiento se muestra como "candidato sugerido" en la respuesta de `GET /candidatos-producto/{id}` pero no se oculta el dato crudo de búsqueda; una persona revisa antes de aprobar. No se decide todavía si hará falta un endpoint de re-emparejamiento manual (ver Preguntas Abiertas).
- **[Riesgo]** Sin scoring real, `product-scout` podría devolver demasiados candidatos de baja calidad para revisión manual. → **Mitigación**: aceptable para v1 dado el modelo de validación manual; se prioriza no fabricar datos sobre optimizar el ranking.
- **[Riesgo]** Spocket, InnovaGoods, Alibaba Group, Zentrada, y DP todavía no tienen su tipo de acceso confirmado (API/feed/panel manual); diseñar el contrato `ClienteProveedor` sin conocer sus formas reales de respuesta es una apuesta razonada, no una certeza. → **Mitigación**: el contrato se limita a lo mínimo común (`buscarProductos(termino) → ProductoProveedorCandidato[]`); si algún proveedor solo ofrece un feed CSV/XML sin búsqueda por término, su implementación de `ClienteProveedor` hará el filtrado internamente sobre el feed descargado, sin cambiar la interfaz. Confirmar el acceso real de cada uno antes de implementarlo es tarea de un cambio de OpenSpec posterior, no de este.

## Plan de Migración

1. Nueva migración de Prisma que añade `Nicho`, `CandidatoProducto`, `SenalInvestigacion`, `ProductoProveedor` (sin datos existentes que migrar — es la primera migración del proyecto).
2. No se requiere estrategia de rollback más allá de revertir la migración, ya que no hay datos de producción todavía.
3. Variables de entorno nuevas a documentar en `.env.example` y `docs/development_guide.md`: `META_AD_LIBRARY_API_TOKEN`, `TIKTOK_CREATIVE_CENTER_API_KEY`, `BIGBUY_API_KEY`.

## Preguntas Abiertas

- ¿El emparejamiento con el catálogo de proveedor debe ser automático (heurística de palabra clave, como aquí se propone) o requerir selección manual desde el primer momento? Afecta si se necesita un endpoint adicional `PATCH /candidatos-producto/{id}/proveedor`.
- ¿Qué librería Node concreta se usa para Google Trends? Requiere una verificación rápida de mantenimiento activo antes de fijarla en `package.json`.
- ¿`Nicho` se crea manualmente por una persona antes de correr `product-scout`, o el pipeline puede proponer nichos nuevos? Este cambio asume que `Nicho` ya existe y se selecciona como parámetro de entrada al pipeline.
- Para cada uno de Spocket, InnovaGoods, Alibaba Group, y Zentrada: ¿tienen API oficial, un feed de datos (CSV/XML), o solo panel manual sin exportación? Bloquea la implementación de su `ClienteProveedor` concreto.
- ¿Qué es exactamente "DP"? El nombre llegó abreviado; hace falta confirmar el proveedor real antes de poder investigar su acceso.
