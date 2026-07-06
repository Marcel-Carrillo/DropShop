import { Request, Response } from 'express';
import { RepositorioCandidatoProducto } from '../repositories/repositorioCandidatoProducto';
import {
  CandidatoSinMargenError,
  CandidatoSinSenalInvestigacionError,
  ServicioProductScout,
} from '../services/servicioProductScout';

/**
 * DTOs explícitos y opt-in: nunca serializar el objeto Prisma completo, para
 * no filtrar refProveedor ni ningún otro dato interno de proveedor
 * (docs/backend-standards.md §3, docs/data-model.md).
 */
function aDtoLista(candidato: { id: string; nombre: string; estado: string; margenNetoEstimado: number | null }) {
  return {
    id: candidato.id,
    nombre: candidato.nombre,
    estado: candidato.estado,
    margenNetoEstimado: candidato.margenNetoEstimado,
  };
}

function aDtoDetalle(candidato: {
  id: string;
  nombre: string;
  estado: string;
  margenNetoEstimado: number | null;
  senalesInvestigacion: { fuente: string; obtenidoEn: Date }[];
  productosProveedor: { precioCoste: number; tasaIva: number; estadoStock: string }[];
}) {
  return {
    id: candidato.id,
    nombre: candidato.nombre,
    estado: candidato.estado,
    margenNetoEstimado: candidato.margenNetoEstimado,
    senalesInvestigacion: candidato.senalesInvestigacion.map((s) => ({
      fuente: s.fuente,
      obtenidoEn: s.obtenidoEn,
    })),
    desgloseMargen: candidato.productosProveedor.map((p) => ({
      precioCoste: p.precioCoste,
      tasaIva: p.tasaIva,
      estadoStock: p.estadoStock,
    })),
  };
}

export function crearCandidatosProductoController(
  repositorioCandidatoProducto: RepositorioCandidatoProducto,
  servicioProductScout: ServicioProductScout,
) {
  return {
    async listar(_req: Request, res: Response) {
      const candidatos = await repositorioCandidatoProducto.listar();
      res.status(200).json(candidatos.map(aDtoLista));
    },

    async obtener(req: Request, res: Response) {
      const candidato = await repositorioCandidatoProducto.obtenerPorId(req.params.id);
      if (!candidato) {
        res.status(404).json({ error: 'Candidato de producto no encontrado' });
        return;
      }
      res.status(200).json(aDtoDetalle(candidato));
    },

    async aprobar(req: Request, res: Response) {
      const aprobadoPor = req.body?.aprobadoPor ?? 'desconocido';

      try {
        const candidato = await servicioProductScout.aprobar(req.params.id, aprobadoPor);
        res.status(200).json(aDtoLista(candidato));
      } catch (error) {
        if (
          error instanceof CandidatoSinSenalInvestigacionError ||
          error instanceof CandidatoSinMargenError
        ) {
          res.status(409).json({ error: error.message });
          return;
        }
        throw error;
      }
    },
  };
}
