# DropShop — Backend de Operaciones de Dropshipping + Dashboard de Admin

Este proyecto usa Specboot y OpenSpec para dar soporte a un desarrollo guiado por especificaciones con agentes de IA de código.

El objetivo de este repositorio es proporcionar un flujo de desarrollo consistente, estándares técnicos compartidos, roles de agentes de IA reutilizables, y documentación específica del proyecto para construir DropShop: el backend interno y el dashboard de admin que automatiza las operaciones de tiendas de dropshipping detrás de una tienda Shopify.

## Contexto del Proyecto

DropShop automatiza el lanzamiento y la operación de tiendas de dropshipping para productos virales y vendibles, usando **Shopify** como plataforma de tienda y checkout, y anuncios de pago en redes sociales (empezando por **Meta Ads**) para la adquisición de clientes.

Este repositorio **no** es la tienda online — esa es Shopify. Este repositorio construye los "trabajadores de IA" internos y el backend/dashboard de operaciones que están detrás de ella:

* **product-scout** — investiga candidatos de producto usando datos externos reales (Meta Ad Library API, TikTok Creative Center, Google Trends), cruzados con el catálogo de proveedores y márgenes (BigBuy, Spocket, InnovaGoods, Alibaba Group, Zentrada, DP).
* **content-generator** — genera copy de producto, ofertas y guiones de anuncio mediante la API de Claude, vinculados a un candidato de producto específico.
* **store-sync** — publica productos aprobados en la tienda Shopify en producción a través de la Shopify Admin API.
* **admin dashboard** — interfaz React de uso exclusivamente interno para revisar candidatos de producto, contenido generado, campañas y gasto.

El modelo operativo es **automatización con validación manual**: una persona aprueba antes de que un producto se publique en Shopify o antes de que se comprometa gasto publicitario real. La automatización completa de estas validaciones es un paso futuro, no la primera versión.

Conceptos de dominio principales:

* Nichos
* Candidatos de producto y señales de investigación
* Productos de proveedor (BigBuy, Spocket, InnovaGoods, Alibaba Group, Zentrada, DP)
* Tiendas y productos de tienda (Shopify)
* Activos de contenido (copy, guiones de anuncio)
* Campañas de anuncios, creatividades de anuncio, registros de gasto en anuncios

## 📁 Estructura del Repositorio

```text
.
├── backend/                          # Node.js/TypeScript/Express/Prisma — pipelines y API de admin
│   ├── src/
│   │   ├── integrations/              # Clientes de API externas
│   │   ├── services/                  # Lógica de negocio
│   │   ├── repositories/              # Acceso a datos vía Prisma
│   │   ├── controllers/ routes/       # API de admin
│   │   └── index.ts
│   ├── prisma/schema.prisma
│   └── package.json
├── frontend/                         # React/TypeScript — dashboard de admin (pendiente de scaffoldear)
├── docs/                             # Estándares de desarrollo y especificaciones
│   ├── base-standards.md             # Reglas de desarrollo fundamentales
│   ├── backend-standards.md          # Estándares de servicios/repositorios/API de admin de backend
│   ├── frontend-standards.md         # Estándares del dashboard de admin
│   ├── integrations-standards.md     # Estándares de clientes de API externas (Shopify, Meta, TikTok, BigBuy, Claude)
│   ├── documentation-standards.md    # Reglas del flujo de trabajo de documentación
│   ├── data-model.md                 # Entidades, relaciones, reglas de validación
│   ├── api-spec.yml                  # Especificación de la API interna de admin
│   ├── development_guide.md          # Configuración inicial y variables de entorno (documento vivo)
│   └── openspec-tasks-mandatory-steps.md
├── ai-specs/
│   ├── agents/                       # Definiciones de roles de agentes de IA especializados
│   │   ├── backend-developer.md
│   │   ├── frontend-developer.md
│   │   ├── integrations-developer.md
│   │   └── growth-strategy-analyst.md
│   ├── skills/                       # Skills reutilizables de flujo de trabajo de IA
│   └── scripts/
├── openspec/
│   ├── config.yaml                   # Configuración del desarrollo guiado por especificaciones
│   ├── changes/                      # Cambios de OpenSpec activos y archivados
│   └── specs/                        # Especificaciones de capacidades vivas
├── AGENTS.md / CLAUDE.md / codex.md / GEMINI.md   # Todos apuntan a docs/base-standards.md
└── .claude/ .cursor/ .codex/ .gemini/              # Configuración de comandos/skills de OpenSpec por herramienta
```

## Primeros Pasos

Este repositorio actualmente solo contiene el andamiaje de desarrollo guiado por especificaciones (estándares, agentes, flujo de trabajo de OpenSpec). Todavía no existe código de backend ni de frontend.

Empieza tu primer cambio con:

```text
/opsx:propose "tu idea"
```

Ver `docs/development_guide.md` para el stack tecnológico planificado y las variables de entorno requeridas (ninguna de las cuales existe todavía — ese archivo es un documento vivo que se irá completando a medida que se construya el proyecto).
