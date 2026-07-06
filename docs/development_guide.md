---

description: Guía de configuración y entorno para DropShop.
alwaysApply: false

---

# Guía de Desarrollo

Este es un documento vivo — se irá completando a medida que se construya realmente el andamiaje de backend/frontend.

## Stack Tecnológico

* Backend: Node.js, TypeScript, Express, Prisma, PostgreSQL
* Frontend: React, TypeScript, React Router, React Bootstrap, Axios (todavía sin scaffoldear — ver `frontend/README.md`)
* Testing: Jest (backend), React Testing Library y Playwright (frontend, cuando exista)
* Gestor de paquetes: **npm**

## Estructura del Repositorio (decidido 2026-07-06)

Monorepo con `backend/` y `frontend/` separados:

```text
backend/    # Node.js/TypeScript/Express/Prisma — pipelines y API de admin
frontend/   # React/TypeScript — dashboard de admin (pendiente de scaffoldear)
```

Cada uno tiene su propio `package.json`. No hay `package.json` en la raíz del repo.

## Variables de Entorno Requeridas

Definidas en `backend/.env.example`. Estado actual:

* `DATABASE_URL` — cadena de conexión a PostgreSQL. Con `backend/docker-compose.yml` (ver abajo), es `postgresql://dropshop:dropshop@localhost:5432/dropshop?schema=public`.
* `META_AD_LIBRARY_API_TOKEN` — Meta Ad Library API (investigación, gratuita/oficial). Implementado en `product-scout`.
* `TIKTOK_CREATIVE_CENTER_API_KEY` — datos de investigación de TikTok. Implementado en `product-scout`.
* `BIGBUY_API_KEY` — catálogo/coste/stock de BigBuy (único proveedor con acceso confirmado). Implementado en `product-scout`.
* `PORT` — puerto del servidor Express (por defecto `3000`).

Pendientes de futuros cambios (no existen todavía):

* `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_ADMIN_API_TOKEN` — Shopify Admin API (la tienda aún no está creada).
* `META_MARKETING_API_TOKEN`, `META_AD_ACCOUNT_ID` — Meta Marketing API (con capacidad de gasto, sandbox/dry-run por defecto según `docs/integrations-standards.md`).
* `ANTHROPIC_API_KEY` — API de Claude para generación de contenido.
* Credenciales de Spocket, InnovaGoods, Alibaba Group, Zentrada, DP — pendientes de confirmar su tipo de acceso (ver `docs/integrations-standards.md` §1.1).

## Configuración Inicial

* Gestor de paquetes: **npm** (usar `npm ci` cuando exista `package-lock.json`, `npm install` para instalar por primera vez).
* Base de datos local: **Docker Compose** (`backend/docker-compose.yml`, servicio `postgres`, Postgres 16). Levantar con `docker compose up -d` desde `backend/`. Estrategia de datos semilla (seed script): todavía pendiente, no existe ninguno todavía.
* Entorno de despliegue: no decidido (ver `docs/base-standards.md` §8) — Docker Compose es solo para desarrollo local, no implica una decisión de despliegue en producción.

## Comandos (backend/)

Ejecutar desde `backend/`:

```bash
docker compose up -d # levantar Postgres local
npm install          # instalar dependencias
npm run dev          # levantar en modo desarrollo (ts-node-dev)
npm run build         # compilar a dist/
npm start             # ejecutar el build compilado
npm test              # tests con Jest
npm run lint          # ESLint
npm run typecheck     # tsc --noEmit
npm run prisma:generate  # regenerar el cliente de Prisma tras cambios de schema
npm run prisma:migrate   # crear/aplicar una migración (requiere DATABASE_URL apuntando a una base real)
```

## Comandos (frontend/)

Pendientes — el proyecto de frontend todavía no está scaffoldeado (ver `frontend/README.md`).
