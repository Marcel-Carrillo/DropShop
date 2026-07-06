import googleTrends from 'google-trends-api';
import { crearClienteGoogleTrends } from './index';
import { ExternalApiUnavailableError } from '../errores';

jest.mock('google-trends-api', () => ({
  __esModule: true,
  default: { interestOverTime: jest.fn() },
}));

const interestOverTimeMock = googleTrends.interestOverTime as jest.Mock;

describe('crearClienteGoogleTrends', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('devuelve la carga útil parseada de una consulta exitosa', async () => {
    interestOverTimeMock.mockResolvedValue(JSON.stringify({ default: { timelineData: [{ value: [42] }] } }));

    const cliente = crearClienteGoogleTrends();
    const resultado = await cliente.consultarInteres('accesorios para mascotas');

    expect(resultado).toEqual({ cargaUtil: { default: { timelineData: [{ value: [42] }] } } });
  });

  it('lanza ExternalApiUnavailableError si la librería falla', async () => {
    interestOverTimeMock.mockRejectedValue(new Error('scraping bloqueado'));

    const cliente = crearClienteGoogleTrends();

    await expect(cliente.consultarInteres('correa')).rejects.toThrow(ExternalApiUnavailableError);
  });

  it('lanza ExternalApiUnavailableError si la respuesta no es JSON válido', async () => {
    interestOverTimeMock.mockResolvedValue('no es json');

    const cliente = crearClienteGoogleTrends();

    await expect(cliente.consultarInteres('correa')).rejects.toThrow(ExternalApiUnavailableError);
  });
});
