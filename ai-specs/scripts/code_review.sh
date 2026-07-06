#!/usr/bin/env bash
# code_review.sh - Informe básico de revisión de código

set -euo pipefail

echo "Iniciando revisión de código..."

if ! command -v agent >/dev/null 2>&1; then
  echo "Error: no se encontró el comando 'agent' en el PATH."
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
OUTPUT_FILE="${SCRIPT_DIR}/review_${TIMESTAMP}.txt"

if agent -p --output-format text \
  "Revisa los cambios de código recientes y da feedback sobre:
  - Calidad y legibilidad del código
  - Posibles bugs o problemas
  - Consideraciones de seguridad
  - Cumplimiento de buenas prácticas

  Aporta sugerencias de mejora concretas." > "${OUTPUT_FILE}"; then
  if [[ -s "${OUTPUT_FILE}" ]]; then
    echo "Revisión de código completada con éxito."
    echo "Revisión guardada en: ${OUTPUT_FILE}"
  else
    echo "La revisión de código falló: el archivo de salida está vacío."
    exit 1
  fi
else
  echo "La revisión de código falló al ejecutar 'agent'."
  exit 1
fi
