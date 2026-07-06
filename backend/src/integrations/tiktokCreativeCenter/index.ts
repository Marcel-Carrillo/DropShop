import { ResultadoInvestigacion } from '../tipos/resultadoInvestigacion';
import { ExternalApiAuthError, ExternalApiRateLimitError, ExternalApiUnavailableError } from '../errores';
import { conBackoff } from '../backoff';

const BASE_URL = 'https://ads.tiktok.com/creative_radar_api/v1/popular_trend/list';

/**
 * Cliente de solo lectura para TikTok Creative Center. TikTok no publica una
 * API REST estable y documentada para este producto (a diferencia de Meta Ad
 * Library) — este endpoint y su forma de respuesta son los mejor documentados
 * públicamente, pero DEBEN confirmarse contra el servicio real en la Tarea 10
 * antes de considerarse fiables. Si el acceso real resulta requerir scraping
 * del panel web en vez de una llamada HTTP directa, este cliente deberá
 * rediseñarse sin cambiar su contrato de salida (ResultadoInvestigacion).
 */
export function crearClienteTikTokCreativeCenter(apiKey: string) {
  return {
    async buscarTendencias(termino: string): Promise<ResultadoInvestigacion> {
      const payload = await conBackoff(
        () => hacerPeticion(apiKey, termino),
        (error) => error instanceof ExternalApiRateLimitError,
      );

      return { cargaUtil: payload };
    },
  };
}

async function hacerPeticion(apiKey: string, termino: string): Promise<unknown> {
  let respuesta: Response;

  try {
    respuesta = await fetch(`${BASE_URL}?keyword=${encodeURIComponent(termino)}`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json',
      },
    });
  } catch (error) {
    throw new ExternalApiUnavailableError('tiktok_creative_center', error);
  }

  if (respuesta.status === 429) {
    throw new ExternalApiRateLimitError('tiktok_creative_center');
  }

  if (respuesta.status === 401 || respuesta.status === 403) {
    throw new ExternalApiAuthError('tiktok_creative_center');
  }

  if (!respuesta.ok) {
    throw new ExternalApiUnavailableError('tiktok_creative_center', `status ${respuesta.status}`);
  }

  return respuesta.json();
}
