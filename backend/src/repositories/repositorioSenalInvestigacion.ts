import { PrismaClient } from '@prisma/client';

export function crearRepositorioSenalInvestigacion(prisma: PrismaClient) {
  return {
    crear(datos: {
      candidatoProductoId: string;
      fuente:
        | 'meta_ad_library'
        | 'tiktok_creative_center'
        | 'google_trends'
        | 'bigbuy'
        | 'spocket'
        | 'innovagoods'
        | 'alibaba_group'
        | 'zentrada'
        | 'dp';
      obtenidoEn: Date;
      cargaUtil: unknown;
    }) {
      return prisma.senalInvestigacion.create({
        data: {
          candidatoProductoId: datos.candidatoProductoId,
          fuente: datos.fuente,
          obtenidoEn: datos.obtenidoEn,
          cargaUtil: datos.cargaUtil as Parameters<typeof prisma.senalInvestigacion.create>[0]['data']['cargaUtil'],
        },
      });
    },

    listarPorCandidato(candidatoProductoId: string) {
      return prisma.senalInvestigacion.findMany({ where: { candidatoProductoId } });
    },

    contarPorCandidato(candidatoProductoId: string) {
      return prisma.senalInvestigacion.count({ where: { candidatoProductoId } });
    },
  };
}

export type RepositorioSenalInvestigacion = ReturnType<typeof crearRepositorioSenalInvestigacion>;
