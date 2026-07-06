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
});
