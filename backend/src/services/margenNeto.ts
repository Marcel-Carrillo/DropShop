export interface EntradaMargenNeto {
  precioVenta: number;
  precioCoste: number | null | undefined;
  tasaIva: number | null | undefined;
  comisionPasarela: number;
  cpaEstimado: number | null | undefined;
}

/**
 * Único punto de cálculo de margen neto del sistema (docs/backend-standards.md §3).
 * Devuelve null cuando falta cualquier dato requerido, en vez de calcular
 * o exponer una cifra parcial que pudiera confundirse con margen bruto.
 */
export function calcularMargenNeto(entrada: EntradaMargenNeto): number | null {
  const { precioVenta, precioCoste, tasaIva, comisionPasarela, cpaEstimado } = entrada;

  if (
    precioCoste === null ||
    precioCoste === undefined ||
    tasaIva === null ||
    tasaIva === undefined ||
    cpaEstimado === null ||
    cpaEstimado === undefined
  ) {
    return null;
  }

  const ivaSobreVenta = precioVenta * tasaIva;
  const comisionSobreVenta = precioVenta * comisionPasarela;

  return precioVenta - precioCoste - ivaSobreVenta - comisionSobreVenta - cpaEstimado;
}
