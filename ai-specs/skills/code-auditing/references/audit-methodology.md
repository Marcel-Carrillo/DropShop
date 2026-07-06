# Metodología de Auditoría de Código

Este documento proporciona un enfoque exhaustivo y sistemático para la auditoría de calidad de código. Seguir estas fases para un análisis completo.

## Fase 0: Configuración Previa al Análisis

Antes de analizar código, establecer el contexto:

### 1. Configuración del Proyecto
- **Archivos de paquete**: package.json, requirements.txt, go.mod, pom.xml, etc.
- **Stack tecnológico**: identificar lenguajes, frameworks, y librerías principales
- **Configuraciones de linting**: eslint, prettier, black, golint, etc.
- **Documentación del proyecto**: CLAUDE.md, README.md para directrices específicas del proyecto

### 2. Comprobaciones de Línea Base
Ejecutar el linting y testing existentes:
```bash
# JavaScript/TypeScript
npm run lint
npm run typecheck
npm test

# Python
black --check .
flake8
pytest

# Go
go vet ./...
golint ./...
```

Documentar los errores/advertencias existentes como línea base.

### 3. Carga de Documentación
Usar Context7 para precargar documentación de las librerías principales identificadas:
```
mcp__context7__resolve-library-id  → Obtener el ID de la librería
mcp__context7__query-docs    → Cargar buenas prácticas actuales
```

## Fase 1: Descubrimiento

### Identificación de Archivos
Encontrar todos los archivos de código por tipo:
```
*.js, *.ts, *.jsx, *.tsx  (JavaScript/TypeScript)
*.py                       (Python)
*.java                     (Java)
*.go                       (Go)
*.rs                       (Rust)
*.rb                       (Ruby)
```

### Organización
- Agrupar archivos por módulo/funcionalidad para el análisis contextual
- Crear una lista de seguimiento para el progreso sistemático
- Priorizar la lógica de negocio principal sobre las utilidades

## Fase 2: Análisis Archivo por Archivo

Para cada archivo, analizar las siguientes categorías:

### Código Muerto
- Funciones y métodos sin usar
- Variables e imports sin usar
- Bloques de código inalcanzables
- Código comentado
- Funcionalidades obsoletas que siguen presentes

### Code Smells y Antipatrones
- Funciones de más de 50 líneas
- Alta complejidad ciclomática (> 10)
- Condicionales profundamente anidados (> 3 niveles)
- Números mágicos sin constantes
- Duplicación de código por copiar y pegar
- Objetos/funciones "dios" que hacen demasiado
- Listas de parámetros largas (> 5 parámetros)

### Vulnerabilidades de Seguridad
- Secretos, claves de API, contraseñas escritas directamente en el código
- Vulnerabilidades de inyección SQL
- Riesgos de XSS (Cross-Site Scripting)
- Riesgos de inyección de comandos
- Deserialización insegura
- Validación de entrada faltante
- Divulgación de información en errores

### Problemas de Rendimiento
- Algoritmos O(n²) o peores en rutas críticas
- Índices de base de datos faltantes
- Patrones de consulta N+1
- Operaciones síncronas innecesarias
- Caché faltante para operaciones costosas
- Asignaciones grandes de memoria en bucles
- E/S bloqueante en contextos asíncronos

### Problemas de TypeScript/Seguridad de Tipos
- Anotaciones de tipo faltantes
- Uso excesivo del tipo `any`
- Aserciones de tipo que podrían evitarse
- Tipos personalizados que duplican paquetes oficiales @types/*
- Comprobaciones de null/undefined faltantes

### Problemas de Async/Promesas
- Palabras clave `await` faltantes
- Rechazos de promesas sin manejar
- Callback hell que debería usar async/await
- Promesas "fire-and-forget" sin manejo de errores

### Fugas de Memoria
- Event listeners no eliminados en la limpieza
- Timers (setInterval, setTimeout) no limpiados
- Objetos grandes retenidos innecesariamente
- Closures que mantienen referencias demasiado tiempo
- Referencias del DOM mantenidas tras eliminar el elemento

### Manejo de Errores
- Bloques catch vacíos
- Patrones de capturar-e-ignorar
- Try/catch faltante en código async
- Tipos de error inconsistentes
- Mensajes de error genéricos que ocultan la causa raíz

## Fase 3: Verificación de Buenas Prácticas

### Comprobación de Documentación con Context7
Para cada librería principal identificada:

1. **Resolver el ID de la librería**:
   ```
   mcp__context7__resolve-library-id: "react"
   ```

2. **Obtener las buenas prácticas actuales**:
   ```
   mcp__context7__query-docs: {
     "context7CompatibleLibraryID": "/facebook/react",
     "topic": "hooks best practices"
   }
   ```

3. **Áreas de enfoque**:
   - Guías de migración entre versiones
   - Funcionalidades obsoletas y sus reemplazos
   - Buenas prácticas de rendimiento
   - Consideraciones de seguridad
   - Errores comunes y antipatrones

### Investigación en GitHub
Usar la CLI `gh` para investigar el uso en el mundo real:

```bash
# Buscar patrones
gh search code "useEffect cleanup" --language=typescript

# Comprobar la salud del repositorio
gh repo view [library] --json stargazersCount,updatedAt,openIssues

# Buscar avisos de seguridad
gh api /repos/{owner}/{repo}/security-advisories
```

### Contrastar Hallazgos
- Comparar la implementación real con la documentación oficial
- Identificar desviaciones de los patrones recomendados
- Anotar patrones obsoletos que necesitan modernizarse
- Señalar antipatrones explícitamente desaconsejados en la documentación

## Fase 3.5: Verificación de Tipos de TypeScript

Para proyectos TypeScript, realizar análisis de tipos adicional:

### Comprobar Tipos Duplicados
Buscar interfaces personalizadas que reflejan tipos oficiales:
- Tipos de React (React.FC, React.Component, tipos de evento)
- Tipos de Node.js (Buffer, Process, Global)
- Tipos del DOM (HTMLElement, tipos de Event)
- Tipos de Express (Request, Response)
- Tipos de librerías populares (lodash, axios, etc.)

### Verificar Paquetes @types
```bash
# Comprobar si existen tipos oficiales
npm view @types/[library] types

# Verificar las versiones de @types instaladas
npm ls @types/*
```

### Problemas Comunes
- `IRequest` personalizado cuando ya existe `express.Request`
- Tipos de evento personalizados cuando React ya los proporciona
- Duplicar tipos integrados de `@types/node`

## Fase 4: Detección de Patrones

Buscar problemas recurrentes en todo el código:

### Patrones Entre Archivos
- El mismo antipatrón repetido en varios archivos
- Funciones de utilidad duplicadas
- Enfoques inconsistentes de manejo de errores
- Estilos de código diferentes en distintos módulos

### Oportunidades de Abstracción
- Código repetido que podría ser una función de utilidad
- Patrones comunes que podrían ser hooks (React)
- Preocupaciones transversales que necesitan middleware

### Inconsistencias
- Estilos async mezclados (callbacks, promesas, async/await)
- Convenciones de nombrado inconsistentes
- Diferentes estrategias de manejo de errores
- Patrones de organización de código variables

## Fase 5: Recomendaciones de Librerías

Para implementaciones personalizadas, encontrar reemplazos maduros:

### Proceso de Descubrimiento
1. **Comprobar primero las librerías existentes** - Usar Context7 para ver si las librerías actuales ya proporcionan la funcionalidad necesaria
2. **Buscar en registros de paquetes** - npm, PyPI, crates.io, etc.
3. **Verificar la salud de la librería**:
   - Commits recientes (desarrollo activo)
   - Issues abiertas (capacidad de respuesta)
   - Estadísticas de descargas (adopción de la comunidad)
   - Avisos de seguridad (historial de vulnerabilidades)

### Criterios de Evaluación
- **Mantenimiento**: Último commit < 6 meses
- **Adopción**: Cantidad significativa de descargas/estrellas
- **Seguridad**: Sin vulnerabilidades sin resolver
- **Tamaño del bundle**: Importante para código de frontend
- **Estabilidad de la API**: Versionado semántico, guías de migración
- **Documentación**: Ejemplos claros y documentación de API

### Reemplazos Comunes
| Implementación Personalizada | Librería Recomendada |
|----------------------|---------------------|
| Manipulación de fechas | date-fns, dayjs |
| Cliente HTTP | axios, ky |
| Validación de formularios | zod, yup |
| Gestión de estado | zustand, jotai |
| Clonado profundo | lodash/cloneDeep, structuredClone |
| Generación de UUID | uuid, nanoid |
| Lógica de reintento | p-retry, async-retry |

## Fase 6: Generación de Informe

### Estructura del Informe

#### Resumen Ejecutivo (2-3 párrafos)
- Total de archivos analizados
- Resumen de hallazgos de alto nivel
- Riesgos y recomendaciones clave

#### Problemas Críticos (Acción Inmediata)
Para cada uno:
- Ruta de archivo y número de línea
- Descripción del problema
- Impacto en seguridad/estabilidad
- Ejemplo de corrección
- Estimación de esfuerzo

#### Problemas de Alta Prioridad
- Cuellos de botella de rendimiento
- Problemas de mantenibilidad
- Manejo de errores faltante

#### Problemas de Prioridad Media
- Violaciones de buenas prácticas
- Preocupaciones de calidad de código
- Mejoras de seguridad de tipos

#### Problemas de Baja Prioridad
- Inconsistencias de estilo
- Mejoras menores
- Huecos de documentación

#### Recomendaciones de Librerías
Para cada reemplazo sugerido:
- Ubicación del código personalizado actual
- Librería recomendada
- Esfuerzo de migración
- Impacto en el tamaño del bundle

#### Victorias Rápidas
Correcciones de bajo esfuerzo y alto valor:
- < 30 minutos para implementar
- Alto impacto en calidad/seguridad

#### Plan de Acción
Pasos priorizados con:
- Estimaciones de esfuerzo (S/M/L/XL)
- Dependencias entre tareas
- Asignación de sprint sugerida

### Requisitos de Formato del Informe

Cada problema debe incluir:
```markdown
### [PRIORIDAD] Título del Problema
**Ubicación:** `src/auth/login.js:42`

**Problema:**
Descripción del problema y por qué importa.

**Antes:**
```javascript
// código problemático
```

**Después:**
```javascript
// código corregido
```

**Esfuerzo:** S (< 30 min) | M (1-4 horas) | L (4-8 horas) | XL (> 8 horas)
```

## Referencia de Uso de Herramientas

### Context7
```
# Resolver primero el ID de la librería
mcp__context7__resolve-library-id: "express"

# Luego obtener la documentación
mcp__context7__query-docs: {
  "context7CompatibleLibraryID": "/expressjs/express",
  "topic": "middleware"
}
```

### GitHub CLI
```bash
# Salud del repositorio
gh repo view owner/repo --json stargazersCount,updatedAt

# Búsqueda de código
gh search code "pattern" --language=javascript

# Búsqueda de issues
gh search issues "memory leak" --repo=owner/repo
```

### Investigación de Paquetes
Usar `mcp__fetch__fetch` para páginas de registros de paquetes:
- npmjs.com/package/[name]
- pypi.org/project/[name]

## Errores Comunes a Evitar

1. **No confiar en suposiciones** - Verificar siempre con documentación
2. **No sugerir patrones obsoletos** - Comprobar las buenas prácticas actuales
3. **No recomendar librerías sin mantenimiento** - Verificar la actividad
4. **No ignorar las convenciones del proyecto** - Respetar las directrices de CLAUDE.md
5. **No romper funcionalidad** - Asegurar que las correcciones sean seguras
6. **No sobrediseñar** - Considerar la relación coste/beneficio
7. **No saltarse las comprobaciones de tipos de TypeScript** - Los tipos son documentación
8. **No ignorar el tamaño del bundle** - El rendimiento de frontend importa

## Optimización de Rendimiento

Para bases de código grandes:
- **Procesamiento en paralelo**: analizar varios archivos simultáneamente
- **Operaciones por lotes**: agrupar comprobaciones similares
- **Escaneo selectivo**: enfocarse primero en los archivos cambiados
- **Cachear documentación**: reutilizar las búsquedas de Context7
- **Informe progresivo**: proporcionar resultados intermedios
