export interface OpcionesBackoff {
  reintentosMaximos?: number;
  esperaBaseMs?: number;
}

/**
 * Backoff exponencial compartido por los clientes de integración
 * (docs/integrations-standards.md §3). `esReintentable` distingue un error
 * de límite de tasa (reintentable) de cualquier otro fallo.
 */
export async function conBackoff<T>(
  operacion: () => Promise<T>,
  esReintentable: (error: unknown) => boolean,
  opciones: OpcionesBackoff = {},
): Promise<T> {
  const reintentosMaximos = opciones.reintentosMaximos ?? 3;
  const esperaBaseMs = opciones.esperaBaseMs ?? 500;

  let ultimoError: unknown;

  for (let intento = 0; intento <= reintentosMaximos; intento += 1) {
    try {
      return await operacion();
    } catch (error) {
      ultimoError = error;

      if (!esReintentable(error) || intento === reintentosMaximos) {
        throw error;
      }

      const esperaMs = esperaBaseMs * 2 ** intento;
      await new Promise((resolve) => setTimeout(resolve, esperaMs));
    }
  }

  throw ultimoError;
}
