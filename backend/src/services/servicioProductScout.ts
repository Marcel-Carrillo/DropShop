import { ClienteProveedor } from '../integrations/tipos/clienteProveedor';
import { calcularMargenNeto } from './margenNeto';
import { RepositorioCandidatoProducto } from '../repositories/repositorioCandidatoProducto';
import { RepositorioSenalInvestigacion } from '../repositories/repositorioSenalInvestigacion';
import { RepositorioProductoProveedor } from '../repositories/repositorioProductoProveedor';

export class CandidatoSinSenalInvestigacionError extends Error {
  constructor() {
    super('No se puede aprobar: falta al menos una señal de investigación real');
    this.name = 'CandidatoSinSenalInvestigacionError';
  }
}

export class CandidatoSinMargenError extends Error {
  constructor() {
    super('No se puede aprobar: el margen neto estimado todavía no está calculado');
    this.name = 'CandidatoSinMargenError';
  }
}

interface FuenteInvestigacion {
  fuente: 'meta_ad_library' | 'tiktok_creative_center' | 'google_trends';
  buscar(termino: string): Promise<{ cargaUtil: unknown }>;
}

interface DependenciasServicioProductScout {
  repositorioCandidatoProducto: RepositorioCandidatoProducto;
  repositorioSenalInvestigacion: RepositorioSenalInvestigacion;
  repositorioProductoProveedor: RepositorioProductoProveedor;
  fuentesInvestigacion: FuenteInvestigacion[];
  clientesProveedorActivos: ClienteProveedor[];
}

interface EntradaEscanearNicho {
  nichoId: string;
  nombreProducto: string;
  precioVentaEstimado: number;
  comisionPasarela: number;
  cpaEstimado: number | null;
}

/**
 * Orquesta el pipeline product-scout: nunca importa un proveedor o fuente de
 * investigación concreta — recibe siempre listas inyectadas
 * (docs/integrations-standards.md §1.1, design.md decisión 4).
 */
export function crearServicioProductScout(deps: DependenciasServicioProductScout) {
  const {
    repositorioCandidatoProducto,
    repositorioSenalInvestigacion,
    repositorioProductoProveedor,
    fuentesInvestigacion,
    clientesProveedorActivos,
  } = deps;

  return {
    async escanearNicho(entrada: EntradaEscanearNicho) {
      const candidato = await repositorioCandidatoProducto.crear({
        nichoId: entrada.nichoId,
        nombre: entrada.nombreProducto,
      });

      // Cada fuente de investigación se registra como SenalInvestigacion,
      // incluso si el resultado está vacío (docs/base-standards.md §1).
      for (const fuente of fuentesInvestigacion) {
        const resultado = await fuente.buscar(entrada.nombreProducto);
        await repositorioSenalInvestigacion.crear({
          candidatoProductoId: candidato.id,
          fuente: fuente.fuente,
          obtenidoEn: new Date(),
          cargaUtil: resultado.cargaUtil,
        });
      }

      // Emparejamiento con la lista de proveedores activos, vía el contrato
      // ClienteProveedor genérico (nunca acoplado a un proveedor concreto).
      let productoProveedor: Awaited<ReturnType<RepositorioProductoProveedor['crear']>> | null = null;

      for (const cliente of clientesProveedorActivos) {
        const candidatosProveedor = await cliente.buscarProductos(entrada.nombreProducto);

        await repositorioSenalInvestigacion.crear({
          candidatoProductoId: candidato.id,
          fuente: cliente.nombreProveedor as
            | 'bigbuy'
            | 'spocket'
            | 'innovagoods'
            | 'alibaba_group'
            | 'zentrada'
            | 'dp',
          obtenidoEn: new Date(),
          cargaUtil: candidatosProveedor,
        });

        if (candidatosProveedor.length > 0 && !productoProveedor) {
          const mejorCandidato = candidatosProveedor[0];
          productoProveedor = await repositorioProductoProveedor.crear({
            candidatoProductoId: candidato.id,
            nombreProveedor: mejorCandidato.nombreProveedor as
              | 'bigbuy'
              | 'spocket'
              | 'innovagoods'
              | 'alibaba_group'
              | 'zentrada'
              | 'dp',
            refProveedor: mejorCandidato.refProveedor,
            precioCoste: mejorCandidato.precioCoste,
            tasaIva: mejorCandidato.tasaIva,
            estadoStock: mejorCandidato.estadoStock,
            obtenidoEn: mejorCandidato.obtenidoEn,
          });
        }
      }

      const margenNetoEstimado = calcularMargenNeto({
        precioVenta: entrada.precioVentaEstimado,
        precioCoste: productoProveedor?.precioCoste,
        tasaIva: productoProveedor?.tasaIva,
        comisionPasarela: entrada.comisionPasarela,
        cpaEstimado: entrada.cpaEstimado,
      });

      await repositorioCandidatoProducto.actualizarMargen(candidato.id, margenNetoEstimado);

      return { candidatoProductoId: candidato.id, margenNetoEstimado };
    },

    async aprobar(candidatoProductoId: string, aprobadoPor: string) {
      const cantidadSenales = await repositorioSenalInvestigacion.contarPorCandidato(candidatoProductoId);
      if (cantidadSenales === 0) {
        throw new CandidatoSinSenalInvestigacionError();
      }

      const candidato = await repositorioCandidatoProducto.obtenerPorId(candidatoProductoId);
      if (!candidato || candidato.margenNetoEstimado === null) {
        throw new CandidatoSinMargenError();
      }

      return repositorioCandidatoProducto.aprobar(candidatoProductoId, aprobadoPor);
    },
  };
}

export type ServicioProductScout = ReturnType<typeof crearServicioProductScout>;
