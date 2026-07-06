import { ResultadoInvestigacion } from '../tipos/resultadoInvestigacion';
import { ExternalApiAuthError, ExternalApiRateLimitError, ExternalApiUnavailableError } from '../errores';
import { conBackoff } from '../backoff';

const BASE_URL = 'https://graph.facebook.com/v19.0/ads_archive';

// Campos confirmados disponibles para anuncios comerciales (no políticos) contra la
// API real (Tarea 10). impressions/spend/currency/delivery_by_region/estimated_audience_size
// se probaron también y Meta los omite en silencio para este ad_type — están reservados a
// anuncios políticos/de interés social, no a anuncios de producto.
const CAMPOS = [
  'id',
  'page_id',
  'page_name',
  'ad_creative_bodies',
  'ad_creative_link_captions',
  'ad_creative_link_descriptions',
  'ad_creative_link_titles',
  'ad_delivery_start_time',
  'ad_delivery_stop_time',
  'ad_snapshot_url',
  'languages',
  'publisher_platforms',
  'target_ages',
  'target_gender',
  'target_locations',
].join(',');

/**
 * Cliente de solo lectura para Meta Ad Library API (transparencia de anuncios,
 * gratuita/oficial). Forma de respuesta verificada contra la API real (Tarea 10).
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
    ad_type: 'ALL',
    fields: CAMPOS,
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
    // Meta responde siempre con 400 + { error: { type: 'OAuthException' } } tanto para
    // token inválido como para falta de permiso de Ad Library API — nunca usa 401/403
    // (confirmado contra la API real). Sin esto, un fallo de credencial se reportaría
    // como "servicio no disponible" en vez de como error de autenticación.
    const cuerpo = await leerCuerpoDeErrorSeguro(respuesta);
    if (esErrorDeAutenticacionMeta(cuerpo)) {
      throw new ExternalApiAuthError('meta_ad_library');
    }
    throw new ExternalApiUnavailableError('meta_ad_library', `status ${respuesta.status}`);
  }

  return respuesta.json();
}

function esErrorDeAutenticacionMeta(cuerpo: unknown): boolean {
  const error = (cuerpo as { error?: { type?: string } } | null)?.error;
  return error?.type === 'OAuthException';
}

async function leerCuerpoDeErrorSeguro(respuesta: Response): Promise<unknown> {
  try {
    return await respuesta.json();
  } catch {
    return null;
  }
}
