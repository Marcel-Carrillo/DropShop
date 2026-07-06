import { crearClienteMetaAdLibrary } from './index';
import { ExternalApiAuthError, ExternalApiRateLimitError } from '../errores';

function mockFetch(status: number, body: unknown, persistente = false) {
  const respuesta = { ok: status >= 200 && status < 300, status, json: async () => body } as Response;
  const spy = jest.spyOn(global, 'fetch');
  return persistente ? spy.mockResolvedValue(respuesta) : spy.mockResolvedValueOnce(respuesta);
}

describe('crearClienteMetaAdLibrary', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('devuelve la carga útil de una búsqueda exitosa', async () => {
    mockFetch(200, { data: [{ id: 'anuncio-1' }] });

    const cliente = crearClienteMetaAdLibrary('token-de-test');
    const resultado = await cliente.buscarAnuncios('correa para perro');

    expect(resultado).toEqual({ cargaUtil: { data: [{ id: 'anuncio-1' }] } });
  });

  it('pide los campos de copy/segmentación confirmados contra la API real', async () => {
    mockFetch(200, { data: [] });

    const cliente = crearClienteMetaAdLibrary('token-de-test');
    await cliente.buscarAnuncios('correa para perro');

    const urlLlamada = (global.fetch as jest.Mock).mock.calls[0][0] as string;
    for (const campo of ['ad_creative_bodies', 'target_locations', 'publisher_platforms', 'page_name']) {
      expect(decodeURIComponent(urlLlamada)).toContain(campo);
    }
  });

  it('devuelve una carga útil vacía cuando no hay anuncios activos', async () => {
    mockFetch(200, { data: [] });

    const cliente = crearClienteMetaAdLibrary('token-de-test');
    const resultado = await cliente.buscarAnuncios('producto-sin-anuncios');

    expect(resultado).toEqual({ cargaUtil: { data: [] } });
  });

  it('lanza ExternalApiRateLimitError en un 429', async () => {
    mockFetch(429, {}, true);

    const cliente = crearClienteMetaAdLibrary('token-de-test');

    await expect(cliente.buscarAnuncios('correa')).rejects.toThrow(ExternalApiRateLimitError);
  }, 10000);

  it('lanza ExternalApiAuthError en un 401', async () => {
    mockFetch(401, {});

    const cliente = crearClienteMetaAdLibrary('token-invalido');

    await expect(cliente.buscarAnuncios('correa')).rejects.toThrow(ExternalApiAuthError);
  });

  it('lanza ExternalApiAuthError en un 400 con OAuthException (token inválido o sin permiso)', async () => {
    mockFetch(400, { error: { type: 'OAuthException', code: 190 } });

    const cliente = crearClienteMetaAdLibrary('token-invalido');

    await expect(cliente.buscarAnuncios('correa')).rejects.toThrow(ExternalApiAuthError);
  });

  it('lanza ExternalApiUnavailableError en un 400 que no es OAuthException', async () => {
    mockFetch(400, { error: { type: 'GraphMethodException', code: 100 } });

    const cliente = crearClienteMetaAdLibrary('token-de-test');

    await expect(cliente.buscarAnuncios('correa')).rejects.toThrow('meta_ad_library no disponible');
  });

  it('lanza ExternalApiUnavailableError en un 400 con cuerpo no-JSON', async () => {
    const respuesta = {
      ok: false,
      status: 400,
      json: async () => {
        throw new Error('cuerpo no es JSON válido');
      },
    } as unknown as Response;
    jest.spyOn(global, 'fetch').mockResolvedValueOnce(respuesta);

    const cliente = crearClienteMetaAdLibrary('token-de-test');

    await expect(cliente.buscarAnuncios('correa')).rejects.toThrow('meta_ad_library no disponible');
  });

  it('lanza ExternalApiUnavailableError cuando fetch falla por red', async () => {
    jest.spyOn(global, 'fetch').mockRejectedValueOnce(new Error('network down'));

    const cliente = crearClienteMetaAdLibrary('token-de-test');

    await expect(cliente.buscarAnuncios('correa')).rejects.toThrow('meta_ad_library no disponible');
  });
});
