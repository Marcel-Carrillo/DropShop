import { crearClienteTikTokCreativeCenter } from './index';
import { ExternalApiAuthError, ExternalApiRateLimitError } from '../errores';

function mockFetch(status: number, body: unknown, persistente = false) {
  const respuesta = { ok: status >= 200 && status < 300, status, json: async () => body } as Response;
  const spy = jest.spyOn(global, 'fetch');
  return persistente ? spy.mockResolvedValue(respuesta) : spy.mockResolvedValueOnce(respuesta);
}

describe('crearClienteTikTokCreativeCenter', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('devuelve la carga útil de una búsqueda exitosa', async () => {
    mockFetch(200, { trends: [{ id: 'tendencia-1' }] });

    const cliente = crearClienteTikTokCreativeCenter('key-de-test');
    const resultado = await cliente.buscarTendencias('accesorios para mascotas');

    expect(resultado).toEqual({ cargaUtil: { trends: [{ id: 'tendencia-1' }] } });
  });

  it('devuelve una carga útil vacía cuando no hay tendencias', async () => {
    mockFetch(200, { trends: [] });

    const cliente = crearClienteTikTokCreativeCenter('key-de-test');
    const resultado = await cliente.buscarTendencias('producto-sin-tendencia');

    expect(resultado).toEqual({ cargaUtil: { trends: [] } });
  });

  it('lanza ExternalApiRateLimitError en un 429', async () => {
    mockFetch(429, {}, true);

    const cliente = crearClienteTikTokCreativeCenter('key-de-test');

    await expect(cliente.buscarTendencias('correa')).rejects.toThrow(ExternalApiRateLimitError);
  }, 10000);

  it('lanza ExternalApiAuthError en un 403', async () => {
    mockFetch(403, {});

    const cliente = crearClienteTikTokCreativeCenter('key-invalida');

    await expect(cliente.buscarTendencias('correa')).rejects.toThrow(ExternalApiAuthError);
  });
});
