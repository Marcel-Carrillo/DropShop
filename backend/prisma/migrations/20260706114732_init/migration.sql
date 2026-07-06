-- CreateEnum
CREATE TYPE "EstadoCandidatoProducto" AS ENUM ('candidato', 'aprobado', 'rechazado', 'activo', 'eliminado');

-- CreateEnum
CREATE TYPE "FuenteSenalInvestigacion" AS ENUM ('meta_ad_library', 'tiktok_creative_center', 'google_trends', 'bigbuy', 'spocket', 'innovagoods', 'alibaba_group', 'zentrada', 'dp');

-- CreateEnum
CREATE TYPE "NombreProveedor" AS ENUM ('bigbuy', 'spocket', 'innovagoods', 'alibaba_group', 'zentrada', 'dp');

-- CreateTable
CREATE TABLE "Nicho" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "notas" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Nicho_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CandidatoProducto" (
    "id" TEXT NOT NULL,
    "nichoId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "estado" "EstadoCandidatoProducto" NOT NULL DEFAULT 'candidato',
    "margenNetoEstimado" DOUBLE PRECISION,
    "aprobadoEn" TIMESTAMP(3),
    "aprobadoPor" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CandidatoProducto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SenalInvestigacion" (
    "id" TEXT NOT NULL,
    "candidatoProductoId" TEXT NOT NULL,
    "fuente" "FuenteSenalInvestigacion" NOT NULL,
    "obtenidoEn" TIMESTAMP(3) NOT NULL,
    "cargaUtil" JSONB NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SenalInvestigacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductoProveedor" (
    "id" TEXT NOT NULL,
    "candidatoProductoId" TEXT NOT NULL,
    "nombreProveedor" "NombreProveedor" NOT NULL,
    "refProveedor" TEXT NOT NULL,
    "precioCoste" DOUBLE PRECISION NOT NULL,
    "tasaIva" DOUBLE PRECISION NOT NULL,
    "estadoStock" TEXT NOT NULL,
    "obtenidoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductoProveedor_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CandidatoProducto_nichoId_idx" ON "CandidatoProducto"("nichoId");

-- CreateIndex
CREATE INDEX "CandidatoProducto_estado_idx" ON "CandidatoProducto"("estado");

-- CreateIndex
CREATE INDEX "SenalInvestigacion_candidatoProductoId_idx" ON "SenalInvestigacion"("candidatoProductoId");

-- CreateIndex
CREATE INDEX "ProductoProveedor_candidatoProductoId_idx" ON "ProductoProveedor"("candidatoProductoId");

-- AddForeignKey
ALTER TABLE "CandidatoProducto" ADD CONSTRAINT "CandidatoProducto_nichoId_fkey" FOREIGN KEY ("nichoId") REFERENCES "Nicho"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SenalInvestigacion" ADD CONSTRAINT "SenalInvestigacion_candidatoProductoId_fkey" FOREIGN KEY ("candidatoProductoId") REFERENCES "CandidatoProducto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductoProveedor" ADD CONSTRAINT "ProductoProveedor_candidatoProductoId_fkey" FOREIGN KEY ("candidatoProductoId") REFERENCES "CandidatoProducto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
