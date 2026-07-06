# Metodología de Detección de Código Muerto

Este documento proporciona guía para detectar y eliminar código muerto usando herramientas automatizadas y verificación manual.

## Resumen

El código muerto es código que existe en el código fuente pero nunca se ejecuta. Aumenta la carga de mantenimiento, el tamaño del bundle, y la carga cognitiva. Esta metodología usa herramientas especializadas combinadas con verificación por parte del agente para filtrar falsos positivos.

## Tipos de Código Muerto

### 1. Imports Sin Usar
Sentencias de import de módulos/símbolos que nunca se usan:
```javascript
import { unused } from './utils';  // Nunca referenciado
```

### 2. Exports Sin Usar
Funciones, clases, variables exportadas pero nunca importadas en ningún otro lugar:
```javascript
export function formatDate() { ... }  // No se importa en ningún lugar
```

### 3. Variables Sin Usar
Variables declaradas pero nunca leídas:
```python
result = compute()  # Nunca se usa después de la asignación
```

### 4. Funciones/Métodos Sin Usar
Funciones definidas pero nunca llamadas:
```typescript
function legacyHelper() { ... }  // Nunca invocada
```

### 5. Archivos Sin Usar
Archivos completos que no se importan en ningún lugar del código.

### 6. Dependencias Sin Usar
Paquetes en package.json/requirements.txt que no se usan en el código.

### 7. Código Inalcanzable
Código después de sentencias return/throw o en ramas muertas:
```javascript
function foo() {
  return 42;
  console.log('never runs');  // Inalcanzable
}
```

## Herramientas de Detección

### Knip (JavaScript/TypeScript)

**Instalación:**
```bash
npm install -g knip
# o usar vía npx (sin instalación requerida)
```

**Comandos:**
```bash
# Detección (salida por defecto)
npx knip

# Salida JSON para parsear
npx knip --reporter json

# Corregir automáticamente (usar con precaución)
npx knip --fix

# Workspace específico
npx knip --workspace packages/core

# Patrones de inclusión/exclusión
npx knip --include files --exclude dependencies
```

**Configuración (`knip.json`):**
```json
{
  "$schema": "https://unpkg.com/knip@latest/schema.json",
  "entry": ["src/index.ts"],
  "project": ["src/**/*.ts"],
  "ignore": ["**/*.test.ts"],
  "ignoreDependencies": ["@types/*"]
}
```

**Categorías detectadas:**
- files, dependencies, devDependencies
- exports, nsExports, classMembers
- types, nsTypes, enumMembers
- unlisted, binaries, unresolved, duplicates

### Deadcode (Python)

**Instalación:**
```bash
pip install deadcode
```

**Comandos:**
```bash
# Detección
deadcode .

# Con salida detallada
deadcode . --verbose

# Corregir automáticamente
deadcode . --fix

# Simulación (mostrar qué se corregiría)
deadcode . --dry

# Ruta específica
deadcode src/

# Patrones de exclusión
deadcode . --exclude tests/
```

**Capacidades de detección:**
- Imports sin usar (DC01)
- Variables sin usar (DC02)
- Funciones sin usar (DC03)
- Clases sin usar (DC04)
- Métodos sin usar (DC05)

## Detección de Falsos Positivos

**CRÍTICO: Verificar siempre los hallazgos antes de informar al usuario.**

### Falsos Positivos Comunes

#### 1. Imports Dinámicos
```javascript
// Estos imports parecen sin usar pero se cargan en tiempo de ejecución
const module = await import(modulePath);
require(variableName);
```

#### 2. Magia de Framework
```typescript
// Componentes React usados en JSX
export const Button = () => <button />;  // Usado como <Button />

// Decoradores en TypeScript/Python
@decorator
export class Controller {}

// Funciones setup de Vue
export function useCounter() { ... }  // Usado en <script setup>
```

#### 3. Re-exports para API Pública
```typescript
// archivo barril index.ts - los exports SON el propósito
export { Helper } from './helper';  // Re-exportado para uso externo
```

#### 4. Puntos de Entrada
```javascript
// Scripts de CLI, handlers serverless, etc.
export const handler = async (event) => { ... };  // Entrada de AWS Lambda
```

#### 5. Utilidades de Test
```typescript
// Solo se usa en archivos de test
export class TestHelper {}  // Referenciado en *.test.ts
```

#### 6. Referencias Basadas en Strings
```javascript
// Accedido vía strings o reflexión
const fn = functions['dynamicName'];
getattr(obj, 'method_name')()
```

### Lista de Verificación

Para cada elemento señalado, el agente DEBE:

1. **Leer el código señalado** para entender el contexto
2. **Buscar referencias dinámicas**:
   - `import(` o `require(` con variables
   - Interpolación de strings con el nombre del elemento
   - Patrones de `eval`, `getattr`, o reflexión
3. **Comprobar patrones de framework**:
   - React: ¿es un componente usado en JSX?
   - Angular: ¿está decorado con @Component, @Injectable, etc.?
   - Express: ¿es middleware o un handler de ruta?
4. **Comprobar re-exports**:
   - ¿Está esto en un archivo barril index.ts/index.js?
   - ¿Es parte de la API pública?
5. **Comprobar puntos de entrada**:
   - ¿Es esto un script de CLI, handler serverless, o worker?
   - ¿Se referencia en los scripts de package.json o archivos de configuración?

## Flujo de Trabajo

### 1. Ejecutar la Herramienta de Detección
```bash
# Usar el script auxiliar
${CLAUDE_PLUGIN_ROOT}/scripts/dead-code-detect.sh --format json
```

### 2. Parsear y Categorizar
Agrupar los hallazgos por tipo:
- Exports sin usar
- Archivos sin usar
- Dependencias sin usar
- Imports sin usar
- Miembros de clase sin usar

### 3. Verificar Cada Hallazgo
Para cada elemento:
1. Leer el código
2. Comprobar patrones de falso positivo
3. Marcar como "verificado" o "probable falso positivo"

### 4. Presentar el Informe Verificado
Mostrar al usuario:
- Recuentos resumidos (solo elementos verificados)
- Lista detallada con referencias archivo:línea
- Elementos filtrados con las razones

### 5. Aplicar Correcciones (Tras Aprobación)
```bash
# Solo después de que el usuario confirme
npx knip --fix
# o
deadcode . --fix
```

## Integración con Auditorías

### Integración de Comprobación Rápida
- Ejecutar la detección como parte de las comprobaciones automatizadas
- Informar los hallazgos bajo la categoría "Código Muerto"
- No corregir automáticamente; informar al usuario de los hallazgos

### Integración de Auditoría Profunda
- Ejecutar como Fase 2.5: Detección de Código Muerto
- Incluir en el informe exhaustivo
- Proporcionar comandos de corrección para que el usuario los ejecute

### Comando Independiente `/dead-code`
- Flujo de trabajo enfocado solo en código muerto
- Limpieza interactiva con aprobación del usuario
- Mostrar el proceso de verificación

## Buenas Prácticas

1. **Ejecutar regularmente** - Incluir en el pipeline de CI/CD
2. **Configurar correctamente** - Establecer reglas de exclusión para patrones de framework
3. **Testear después de eliminar** - Asegurar que nada se rompe
4. **Revisar antes de commitear** - Se recomienda verificación manual
5. **Documentar excepciones** - Comentar por qué cierto código "muerto" es intencional
6. **Empezar de forma conservadora** - Mejor pasar por alto algo que romper cosas
