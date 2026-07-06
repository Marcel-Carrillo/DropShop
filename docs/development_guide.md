---

description: Guía de configuración y entorno para DropShop.
alwaysApply: false

---

# Guía de Desarrollo

Este es un documento vivo — se irá completando a medida que se construya realmente el andamiaje de backend/frontend. No tratar las entradas de abajo como implementadas; listan lo que hará falta.

## Stack Tecnológico Planificado

* Backend: Node.js, TypeScript, Express, Prisma, PostgreSQL
* Frontend: React, TypeScript, React Router, React Bootstrap, Axios
* Testing: Jest, React Testing Library, Playwright

## Variables de Entorno Requeridas (planificadas)

Ninguna de estas existe todavía — esta es la lista a partir de la cual crear `.env.example` una vez que se monte el andamiaje de los clientes de integración:

* `DATABASE_URL` — cadena de conexión a PostgreSQL
* `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_ADMIN_API_TOKEN` — Shopify Admin API (la tienda aún no está creada, ver notas del proyecto)
* `META_AD_LIBRARY_API_TOKEN` — Meta Ad Library API (investigación, gratuita/oficial)
* `META_MARKETING_API_TOKEN`, `META_AD_ACCOUNT_ID` — Meta Marketing API (con capacidad de gasto, sandbox/dry-run por defecto según `docs/integrations-standards.md`)
* `TIKTOK_CREATIVE_CENTER_API_KEY` — datos de investigación de TikTok
* `BIGBUY_API_KEY` — catálogo/coste/stock de proveedor
* `ANTHROPIC_API_KEY` — API de Claude para generación de contenido

## Configuración Inicial (por definir)

El gestor de paquetes, la estructura del monorepo (repo único vs. división `backend/`/`frontend/` como en ProyectoPrueba), la configuración de Docker/Postgres local, y la estrategia de datos semilla todavía no están decididos. Decidir y documentar esto aquí antes o durante el primer cambio de OpenSpec estilo `backend-project-setup`, siguiendo el enfoque usado en las especificaciones `backend-project-setup` y `frontend-skeleton` de ProyectoPrueba.

## Comandos de Testing (por definir)

Se completarán una vez que existan los scripts de `package.json` (`npm test`, `npm run lint`, etc.), siguiendo el mismo patrón que `backend/package.json` y `frontend/package.json` de ProyectoPrueba.
