import { crearClienteBigBuy } from './index';
import { ExternalApiAuthError, ExternalApiRateLimitError } from '../errores';

function mockFetchOnce(status: number, body: unknown) {
  return jest.spyOn(global, 'fetch').mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response);
}

function mockFetchAlways(status: number, body: unknown) {
  return jest.spyOn(global, 'fetch').mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response);
}

describe('crearClienteBigBuy', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('mapea una respuesta exitosa a ProductoProveedorCandidato[]', async () => {
    mockFetchOnce(200, [
      { id: 1, sku: 'ABC-123', name: 'Correa para perro', wholesalePrice: 5.5, taxRate: 0.21, stock: 40 },
    ]);

    const cliente = crearClienteBigBuy('token-de-test');
    const resultado = await cliente.buscarProductos('correa para perro');

    expect(resultado).toEqual([
      {
        nombreProveedor: 'bigbuy',
        refProveedor: 'ABC-123',
        precioCoste: 5.5,
        tasaIva: 0.21,
        estadoStock: 'en_stock',
        obtenidoEn: expect.any(Date),
      },
    ]);
  });

  it('devuelve un array vacío cuando la búsqueda no tiene resultados', async () => {
    mockFetchOnce(200, []);

    const cliente = crearClienteBigBuy('token-de-test');
    const resultado = await cliente.buscarProductos('producto-inexistente');

    expect(resultado).toEqual([]);
  });

  it('lanza ExternalApiRateLimitError en un 429, distinto de "cero resultados"', async () => {
    mockFetchAlways(429, {});

    const cliente = crearClienteBigBuy('token-de-test');

    await expect(cliente.buscarProductos('correa')).rejects.toThrow(ExternalApiRateLimitError);
  }, 10000);

  it('lanza ExternalApiAuthError en un 401', async () => {
    mockFetchOnce(401, {});

    const cliente = crearClienteBigBuy('token-invalido');

    await expect(cliente.buscarProductos('correa')).rejects.toThrow(ExternalApiAuthError);
  });
});
