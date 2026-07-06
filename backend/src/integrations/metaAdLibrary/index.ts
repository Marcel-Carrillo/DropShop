import { ResultadoInvestigacion } from '../tipos/resultadoInvestigacion';
import { ExternalApiAuthError, ExternalApiRateLimitError, ExternalApiUnavailableError } from '../errores';
import { conBackoff } from '../backoff';

const BASE_URL = 'https://graph.facebook.com/v19.0/ads_archive';

/**
 * Cliente de solo lectura para Meta Ad Library API (transparencia de anuncios,
 * gratuita/oficial). NOTA: confirmar la forma exacta de la respuesta contra la
 * API real en la Tarea 10 antes de dar este cliente por definitivo.
 */
export function crearClienteMetaAdLibrary(accessToken: string) {
  return {
    async buscarAnuncios(termino: string): Promise<ResultadoInvestigacion> {
      const payload = await conBackoff(
        () => hacerPeticion(accessToken, termino),
        (error) => error instanceof ExternalApiRateLimitError,
      );

      return { cargaUtil: payload };
    },
  };
}

async function hacerPeticion(accessToken: string, termino: string): Promise<unknown> {
  const params = new URLSearchParams({
    search_terms: termino,
    ad_reached_countries: "['ES']",
    access_token: accessToken,
  });

  let respuesta: Response;

  try {
    respuesta = await fetch(`${BASE_URL}?${params.toString()}`, {
      headers: { Accept: 'application/json' },
    });
  } catch (error) {
    throw new ExternalApiUnavailableError('meta_ad_library', error);
  }

  if (respuesta.status === 429) {
    throw new ExternalApiRateLimitError('meta_ad_library');
  }

  if (respuesta.status === 401 || respuesta.status === 403) {
    throw new ExternalApiAuthError('meta_ad_library');
  }

  if (!respuesta.ok) {
    throw new ExternalApiUnavailableError('meta_ad_library', `status ${respuesta.status}`);
  }

  return respuesta.json();
}
