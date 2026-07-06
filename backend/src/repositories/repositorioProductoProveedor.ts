import { PrismaClient } from '@prisma/client';

export function crearRepositorioProductoProveedor(prisma: PrismaClient) {
  return {
    crear(datos: {
      candidatoProductoId: string;
      nombreProveedor: 'bigbuy' | 'spocket' | 'innovagoods' | 'alibaba_group' | 'zentrada' | 'dp';
      refProveedor: string;
      precioCoste: number;
      tasaIva: number;
      estadoStock: string;
      obtenidoEn: Date;
    }) {
      return prisma.productoProveedor.create({ data: datos });
    },

    listarPorCandidato(candidatoProductoId: string) {
      return prisma.productoProveedor.findMany({ where: { candidatoProductoId } });
    },
  };
}

export type RepositorioProductoProveedor = ReturnType<typeof crearRepositorioProductoProveedor>;
