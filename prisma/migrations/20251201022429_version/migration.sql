/*
  Warnings:

  - You are about to drop the `plantilla` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."escaleta" DROP CONSTRAINT "escaleta_id_plantilla_fkey";

-- DropForeignKey
ALTER TABLE "public"."historial" DROP CONSTRAINT "historial_id_plantilla_fkey";

-- DropForeignKey
ALTER TABLE "public"."plantilla" DROP CONSTRAINT "plantilla_creado_por_fkey";

-- DropForeignKey
ALTER TABLE "public"."plantilla" DROP CONSTRAINT "plantilla_id_plantilla_origen_fkey";

-- DropForeignKey
ALTER TABLE "public"."plantilla" DROP CONSTRAINT "plantilla_id_programa_fkey";

-- DropTable
DROP TABLE "public"."plantilla";

-- CreateTable
CREATE TABLE "public"."Plantilla" (
    "id_plantilla" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "estructura" JSONB NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'activa',
    "es_global" BOOLEAN NOT NULL DEFAULT false,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,
    "creado_por" INTEGER NOT NULL,
    "id_programa" INTEGER,
    "id_plantilla_origen" INTEGER,

    CONSTRAINT "Plantilla_pkey" PRIMARY KEY ("id_plantilla")
);

-- CreateTable
CREATE TABLE "public"."escaleta_version" (
    "id_version" SERIAL NOT NULL,
    "id_escaleta" INTEGER NOT NULL,
    "version" INTEGER NOT NULL,
    "snapshot" JSONB NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "creado_por" INTEGER NOT NULL,

    CONSTRAINT "escaleta_version_pkey" PRIMARY KEY ("id_version")
);

-- CreateIndex
CREATE UNIQUE INDEX "escaleta_version_id_escaleta_version_key" ON "public"."escaleta_version"("id_escaleta", "version");

-- AddForeignKey
ALTER TABLE "public"."Plantilla" ADD CONSTRAINT "Plantilla_creado_por_fkey" FOREIGN KEY ("creado_por") REFERENCES "public"."usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Plantilla" ADD CONSTRAINT "Plantilla_id_programa_fkey" FOREIGN KEY ("id_programa") REFERENCES "public"."programa"("id_programa") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Plantilla" ADD CONSTRAINT "Plantilla_id_plantilla_origen_fkey" FOREIGN KEY ("id_plantilla_origen") REFERENCES "public"."Plantilla"("id_plantilla") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."escaleta" ADD CONSTRAINT "escaleta_id_plantilla_fkey" FOREIGN KEY ("id_plantilla") REFERENCES "public"."Plantilla"("id_plantilla") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."escaleta_version" ADD CONSTRAINT "escaleta_version_id_escaleta_fkey" FOREIGN KEY ("id_escaleta") REFERENCES "public"."escaleta"("id_escaleta") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."escaleta_version" ADD CONSTRAINT "escaleta_version_creado_por_fkey" FOREIGN KEY ("creado_por") REFERENCES "public"."usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."historial" ADD CONSTRAINT "historial_id_plantilla_fkey" FOREIGN KEY ("id_plantilla") REFERENCES "public"."Plantilla"("id_plantilla") ON DELETE SET NULL ON UPDATE CASCADE;
