import { PrismaClient } from '@prisma/client';

export function crearRepositorioCandidatoProducto(prisma: PrismaClient) {
  return {
    crear(datos: { nichoId: string; nombre: string }) {
      return prisma.candidatoProducto.create({ data: datos });
    },

    listar() {
      return prisma.candidatoProducto.findMany({ orderBy: { creadoEn: 'desc' } });
    },

    obtenerPorId(id: string) {
      return prisma.candidatoProducto.findUnique({
        where: { id },
        include: { senalesInvestigacion: true, productosProveedor: true },
      });
    },

    actualizarMargen(id: string, margenNetoEstimado: number | null) {
      return prisma.candidatoProducto.update({
        where: { id },
        data: { margenNetoEstimado },
      });
    },

    aprobar(id: string, aprobadoPor: string) {
      return prisma.candidatoProducto.update({
        where: { id },
        data: { estado: 'aprobado', aprobadoEn: new Date(), aprobadoPor },
      });
    },
  };
}

export type RepositorioCandidatoProducto = ReturnType<typeof crearRepositorioCandidatoProducto>;
