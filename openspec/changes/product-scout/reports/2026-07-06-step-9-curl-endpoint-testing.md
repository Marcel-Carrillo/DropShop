# Paso 9: Testing Manual de Endpoints con curl

**Fecha**: 2026-07-06
**Cambio**: product-scout
**Servidor**: `npm run dev` en `backend/`, puerto 3000, Postgres local vía `backend/docker-compose.yml`

## GET /api/admin/candidatos-producto

```
curl -s -w "\nHTTP %{http_code}\n" http://localhost:3000/api/admin/candidatos-producto
```

Resultado: `[]`, `HTTP 200` (base de datos vacía en ese momento).

## GET /api/admin/candidatos-producto/:id — no encontrado

```
curl -s -w "\nHTTP %{http_code}\n" http://localhost:3000/api/admin/candidatos-producto/no-existe
```

Resultado: `{"error":"Candidato de producto no encontrado"}`, `HTTP 404`.

## POST /api/admin/candidatos-producto/:id/aprobar — casos de negocio

Se insertaron manualmente 3 registros de prueba vía `psql` para cubrir los tres caminos de la spec (`specs/product-scout/spec.md`, requisito "Aprobación manual de candidato de producto"):

| Escenario | Candidato | Resultado esperado | Resultado obtenido |
|---|---|---|---|
| Sin ninguna `SenalInvestigacion` | `cand-sin-senal` | 409 | `409` — `"falta al menos una señal de investigación real"` ✅ |
| Con señal, `margenNetoEstimado` null | `cand-sin-margen` | 409 | `409` — `"el margen neto estimado todavía no está calculado"` ✅ |
| Con señal y margen (`12.5`) | `cand-aprobable` | 200, estado `aprobado` | `200` — `{"id":"cand-aprobable","nombre":"Producto aprobable","estado":"aprobado","margenNetoEstimado":12.5}` ✅ |

`GET /api/admin/candidatos-producto/cand-aprobable` tras la aprobación confirma el detalle correcto, incluyendo la señal de investigación (`fuente`, `obtenidoEn`) y sin exponer `refProveedor` ni credenciales.

## Restauración de Base de Datos

Tras las pruebas se eliminaron los 3 registros de prueba (`CandidatoProducto`, `SenalInvestigacion`, `Nicho`). Verificado con `SELECT count(*)` en las 4 tablas: **0 filas en todas**, estado idéntico a la línea base del Paso 8.

## Resultado

✅ Paso 9 completo. Los tres caminos de negocio de la aprobación (`200`/`409`/`409`) y los dos de lectura (`200`/`404`) se comportan según la spec. Base de datos restaurada.
