import { calcularMargenNeto } from './margenNeto';

describe('calcularMargenNeto', () => {
  it('calcula el margen neto con datos completos', () => {
    const resultado = calcularMargenNeto({
      precioVenta: 100,
      precioCoste: 30,
      tasaIva: 0.21,
      comisionPasarela: 0.03,
      cpaEstimado: 15,
    });

    // 100 - 30 - (100*0.21) - (100*0.03) - 15 = 100 - 30 - 21 - 3 - 15 = 31
    expect(resultado).toBe(31);
  });

  it('devuelve null cuando falta el coste de proveedor', () => {
    const resultado = calcularMargenNeto({
      precioVenta: 100,
      precioCoste: null,
      tasaIva: 0.21,
      comisionPasarela: 0.03,
      cpaEstimado: 15,
    });

    expect(resultado).toBeNull();
  });

  it('devuelve null cuando falta el CPA estimado', () => {
    const resultado = calcularMargenNeto({
      precioVenta: 100,
      precioCoste: 30,
      tasaIva: 0.21,
      comisionPasarela: 0.03,
      cpaEstimado: undefined,
    });

    expect(resultado).toBeNull();
  });

  it('devuelve null cuando falta la tasa de IVA', () => {
    const resultado = calcularMargenNeto({
      precioVenta: 100,
      precioCoste: 30,
      tasaIva: null,
      comisionPasarela: 0.03,
      cpaEstimado: 15,
    });

    expect(resultado).toBeNull();
  });
});
