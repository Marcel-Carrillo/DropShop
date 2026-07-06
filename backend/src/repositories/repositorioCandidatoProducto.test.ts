import { PrismaClient } from '@prisma/client';
import { crearRepositorioCandidatoProducto } from './repositorioCandidatoProducto';

function crearPrismaMock() {
  return {
    candidatoProducto: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  } as unknown as PrismaClient;
}

describe('repositorioCandidatoProducto', () => {
  it('crear() delega en prisma.candidatoProducto.create', async () => {
    const prisma = crearPrismaMock();
    const repo = crearRepositorioCandidatoProducto(prisma);

    await repo.crear({ nichoId: 'nicho-1', nombre: 'Correa para perro' });

    expect(prisma.candidatoProducto.create).toHaveBeenCalledWith({
      data: { nichoId: 'nicho-1', nombre: 'Correa para perro' },
    });
  });

  it('aprobar() establece estado, aprobadoEn, y aprobadoPor', async () => {
    const prisma = crearPrismaMock();
    const repo = crearRepositorioCandidatoProducto(prisma);

    await repo.aprobar('candidato-1', 'marcel@dropshop.dev');

    expect(prisma.candidatoProducto.update).toHaveBeenCalledWith({
      where: { id: 'candidato-1' },
      data: expect.objectContaining({
        estado: 'aprobado',
        aprobadoPor: 'marcel@dropshop.dev',
        aprobadoEn: expect.any(Date),
      }),
    });
  });

  it('obtenerPorId() incluye señales de investigación y productos de proveedor', async () => {
    const prisma = crearPrismaMock();
    const repo = crearRepositorioCandidatoProducto(prisma);

    await repo.obtenerPorId('candidato-1');

    expect(prisma.candidatoProducto.findUnique).toHaveBeenCalledWith({
      where: { id: 'candidato-1' },
      include: { senalesInvestigacion: true, productosProveedor: true },
    });
  });
});
