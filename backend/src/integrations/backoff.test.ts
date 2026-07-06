import { conBackoff } from './backoff';
import { ExternalApiRateLimitError } from './errores';

describe('conBackoff', () => {
  it('reintenta en error de límite de tasa y termina devolviendo el resultado', async () => {
    let intentos = 0;
    const operacion = jest.fn(async () => {
      intentos += 1;
      if (intentos < 3) {
        throw new ExternalApiRateLimitError('proveedorTest');
      }
      return 'ok';
    });

    const resultado = await conBackoff(
      operacion,
      (error) => error instanceof ExternalApiRateLimitError,
      { esperaBaseMs: 1 },
    );

    expect(resultado).toBe('ok');
    expect(operacion).toHaveBeenCalledTimes(3);
  });

  it('no reintenta un error no reintentable', async () => {
    const operacion = jest.fn(async () => {
      throw new Error('otro error');
    });

    await expect(
      conBackoff(operacion, (error) => error instanceof ExternalApiRateLimitError, { esperaBaseMs: 1 }),
    ).rejects.toThrow('otro error');
    expect(operacion).toHaveBeenCalledTimes(1);
  });

  it('lanza el error tras agotar los reintentos', async () => {
    const operacion = jest.fn(async () => {
      throw new ExternalApiRateLimitError('proveedorTest');
    });

    await expect(
      conBackoff(operacion, () => true, { reintentosMaximos: 2, esperaBaseMs: 1 }),
    ).rejects.toThrow(ExternalApiRateLimitError);
    expect(operacion).toHaveBeenCalledTimes(3);
  });
});
