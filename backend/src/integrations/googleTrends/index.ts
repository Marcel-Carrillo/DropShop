import googleTrends from 'google-trends-api';
import { ResultadoInvestigacion } from '../tipos/resultadoInvestigacion';
import { ExternalApiRateLimitError, ExternalApiUnavailableError } from '../errores';
import { conBackoff } from '../backoff';

/**
 * Cliente de solo lectura para Google Trends, vía la librería Node no oficial
 * `google-trends-api` (no existe API pública oficial de Google Trends — ver
 * openspec/changes/product-scout/design.md, decisión 2 y riesgo asociado).
 * Este cliente puede romperse si Google cambia el comportamiento del
 * scraping interno que usa la librería; degrada lanzando
 * ExternalApiUnavailableError en vez de fallar todo el pipeline.
 */
export function crearClienteGoogleTrends() {
  return {
    async consultarInteres(termino: string): Promise<ResultadoInvestigacion> {
      const payload = await conBackoff(
        () => hacerConsulta(termino),
        (error) => error instanceof ExternalApiRateLimitError,
      );

      return { cargaUtil: payload };
    },
  };
}

async function hacerConsulta(termino: string): Promise<unknown> {
  let respuestaCruda: string;

  try {
    respuestaCruda = await googleTrends.interestOverTime({ keyword: termino, geo: 'ES' });
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : String(error);
    if (mensaje.includes('429')) {
      throw new ExternalApiRateLimitError('google_trends');
    }
    throw new ExternalApiUnavailableError('google_trends', error);
  }

  try {
    return JSON.parse(respuestaCruda);
  } catch (error) {
    throw new ExternalApiUnavailableError('google_trends', error);
  }
}
