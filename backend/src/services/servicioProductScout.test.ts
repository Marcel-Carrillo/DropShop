import {
  crearServicioProductScout,
  CandidatoSinMargenError,
  CandidatoSinSenalInvestigacionError,
} from './servicioProductScout';

function crearDependenciasMock() {
  const repositorioCandidatoProducto = {
    crear: jest.fn().mockResolvedValue({ id: 'candidato-1' }),
    listar: jest.fn(),
    obtenerPorId: jest.fn(),
    actualizarMargen: jest.fn().mockResolvedValue(undefined),
    aprobar: jest.fn().mockResolvedValue({ id: 'candidato-1', estado: 'aprobado' }),
  };

  const repositorioSenalInvestigacion = {
    crear: jest.fn().mockResolvedValue(undefined),
    listarPorCandidato: jest.fn(),
    contarPorCandidato: jest.fn(),
  };

  const repositorioProductoProveedor = {
    crear: jest.fn().mockImplementation((datos) => Promise.resolve({ id: 'proveedor-1', ...datos })),
    listarPorCandidato: jest.fn(),
  };

  return { repositorioCandidatoProducto, repositorioSenalInvestigacion, repositorioProductoProveedor };
}

describe('servicioProductScout', () => {
  describe('escanearNicho', () => {
    it('crea el candidato, persiste una señal por cada fuente, y calcula el margen cuando hay coincidencia de proveedor', async () => {
      const deps = crearDependenciasMock();
      const fuenteMock = {
        fuente: 'meta_ad_library' as const,
        buscar: jest.fn().mockResolvedValue({ cargaUtil: { anuncios: [] } }),
      };
      const clienteProveedorMock = {
        nombreProveedor: 'bigbuy',
        buscarProductos: jest.fn().mockResolvedValue([
          {
            nombreProveedor: 'bigbuy',
            refProveedor: 'SKU-1',
            precioCoste: 10,
            tasaIva: 0.21,
            estadoStock: 'en_stock',
            obtenidoEn: new Date(),
          },
        ]),
      };

      const servicio = crearServicioProductScout({
        ...deps,
        fuentesInvestigacion: [fuenteMock],
        clientesProveedorActivos: [clienteProveedorMock],
      });

      const resultado = await servicio.escanearNicho({
        nichoId: 'nicho-1',
        nombreProducto: 'Correa para perro',
        precioVentaEstimado: 30,
        comisionPasarela: 0.03,
        cpaEstimado: 5,
      });

      expect(deps.repositorioCandidatoProducto.crear).toHaveBeenCalledWith({
        nichoId: 'nicho-1',
        nombre: 'Correa para perro',
      });
      expect(fuenteMock.buscar).toHaveBeenCalledWith('Correa para perro');
      expect(deps.repositorioSenalInvestigacion.crear).toHaveBeenCalledWith(
        expect.objectContaining({ candidatoProductoId: 'candidato-1', fuente: 'meta_ad_library' }),
      );
      expect(deps.repositorioSenalInvestigacion.crear).toHaveBeenCalledWith(
        expect.objectContaining({ candidatoProductoId: 'candidato-1', fuente: 'bigbuy' }),
      );
      expect(deps.repositorioProductoProveedor.crear).toHaveBeenCalledWith(
        expect.objectContaining({ refProveedor: 'SKU-1', precioCoste: 10, tasaIva: 0.21 }),
      );

      // 30 - 10 - (30*0.21) - (30*0.03) - 5 = 30-10-6.3-0.9-5 = 7.8
      expect(resultado.margenNetoEstimado).toBeCloseTo(7.8);
      expect(deps.repositorioCandidatoProducto.actualizarMargen).toHaveBeenCalledWith('candidato-1', expect.closeTo(7.8));
    });

    it('persiste el candidato sin ProductoProveedor y con margen null cuando ningún proveedor activo encuentra coincidencia', async () => {
      const deps = crearDependenciasMock();
      const clienteProveedorSinResultados = {
        nombreProveedor: 'bigbuy',
        buscarProductos: jest.fn().mockResolvedValue([]),
      };

      const servicio = crearServicioProductScout({
        ...deps,
        fuentesInvestigacion: [],
        clientesProveedorActivos: [clienteProveedorSinResultados],
      });

      const resultado = await servicio.escanearNicho({
        nichoId: 'nicho-1',
        nombreProducto: 'Producto raro',
        precioVentaEstimado: 30,
        comisionPasarela: 0.03,
        cpaEstimado: 5,
      });

      expect(deps.repositorioProductoProveedor.crear).not.toHaveBeenCalled();
      expect(resultado.margenNetoEstimado).toBeNull();
      expect(deps.repositorioCandidatoProducto.actualizarMargen).toHaveBeenCalledWith('candidato-1', null);
    });
  });

  describe('aprobar', () => {
    it('aprueba cuando hay señal de investigación y margen calculado', async () => {
      const deps = crearDependenciasMock();
      deps.repositorioSenalInvestigacion.contarPorCandidato.mockResolvedValue(1);
      deps.repositorioCandidatoProducto.obtenerPorId.mockResolvedValue({
        id: 'candidato-1',
        margenNetoEstimado: 12,
      });

      const servicio = crearServicioProductScout({
        ...deps,
        fuentesInvestigacion: [],
        clientesProveedorActivos: [],
      });

      await servicio.aprobar('candidato-1', 'marcel@dropshop.dev');

      expect(deps.repositorioCandidatoProducto.aprobar).toHaveBeenCalledWith('candidato-1', 'marcel@dropshop.dev');
    });

    it('rechaza cuando no hay ninguna señal de investigación', async () => {
      const deps = crearDependenciasMock();
      deps.repositorioSenalInvestigacion.contarPorCandidato.mockResolvedValue(0);

      const servicio = crearServicioProductScout({
        ...deps,
        fuentesInvestigacion: [],
        clientesProveedorActivos: [],
      });

      await expect(servicio.aprobar('candidato-1', 'marcel@dropshop.dev')).rejects.toThrow(
        CandidatoSinSenalInvestigacionError,
      );
      expect(deps.repositorioCandidatoProducto.aprobar).not.toHaveBeenCalled();
    });

    it('rechaza cuando el margen neto todavía es null', async () => {
      const deps = crearDependenciasMock();
      deps.repositorioSenalInvestigacion.contarPorCandidato.mockResolvedValue(1);
      deps.repositorioCandidatoProducto.obtenerPorId.mockResolvedValue({
        id: 'candidato-1',
        margenNetoEstimado: null,
      });

      const servicio = crearServicioProductScout({
        ...deps,
        fuentesInvestigacion: [],
        clientesProveedorActivos: [],
      });

      await expect(servicio.aprobar('candidato-1', 'marcel@dropshop.dev')).rejects.toThrow(CandidatoSinMargenError);
      expect(deps.repositorioCandidatoProducto.aprobar).not.toHaveBeenCalled();
    });
  });
});
