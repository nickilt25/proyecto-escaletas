-- CreateTable
CREATE TABLE "public"."usuario" (
    "id_usuario" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "contraseña" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'activo',
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuario_pkey" PRIMARY KEY ("id_usuario")
);

-- CreateTable
CREATE TABLE "public"."rol" (
    "id_rol" SERIAL NOT NULL,
    "nombre_rol" TEXT NOT NULL,
    "descripcion" TEXT,

    CONSTRAINT "rol_pkey" PRIMARY KEY ("id_rol")
);

-- CreateTable
CREATE TABLE "public"."permiso" (
    "id_permiso" SERIAL NOT NULL,
    "nombre_permiso" TEXT NOT NULL,
    "descripcion" TEXT,

    CONSTRAINT "permiso_pkey" PRIMARY KEY ("id_permiso")
);

-- CreateTable
CREATE TABLE "public"."usuario_rol" (
    "id_usuario" INTEGER NOT NULL,
    "id_rol" INTEGER NOT NULL,
    "es_activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_asignacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuario_rol_pkey" PRIMARY KEY ("id_usuario","id_rol")
);

-- CreateTable
CREATE TABLE "public"."usuario_permiso" (
    "id_usuario" INTEGER NOT NULL,
    "id_permiso" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "fecha_asignacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuario_permiso_pkey" PRIMARY KEY ("id_usuario","id_permiso")
);

-- CreateTable
CREATE TABLE "public"."rol_permiso" (
    "id_rol" INTEGER NOT NULL,
    "id_permiso" INTEGER NOT NULL,

    CONSTRAINT "rol_permiso_pkey" PRIMARY KEY ("id_rol","id_permiso")
);

-- CreateTable
CREATE TABLE "public"."programa" (
    "id_programa" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "tipo" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'activo',
    "duracion" INTEGER NOT NULL,
    "frecuencia" TEXT NOT NULL,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "programa_pkey" PRIMARY KEY ("id_programa")
);

-- CreateTable
CREATE TABLE "public"."usuario_programa" (
    "id_usuario" INTEGER NOT NULL,
    "id_programa" INTEGER NOT NULL,
    "rol_en_programa" TEXT NOT NULL,
    "fecha_asignacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuario_programa_pkey" PRIMARY KEY ("id_usuario","id_programa")
);

-- CreateTable
CREATE TABLE "public"."plantilla" (
    "id_plantilla" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "estructura" JSONB NOT NULL,
    "es_global" BOOLEAN NOT NULL DEFAULT false,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,
    "creado_por" INTEGER NOT NULL,
    "id_programa" INTEGER,
    "id_plantilla_origen" INTEGER,

    CONSTRAINT "plantilla_pkey" PRIMARY KEY ("id_plantilla")
);

-- CreateTable
CREATE TABLE "public"."escaleta" (
    "id_escaleta" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "fecha_emision" TIMESTAMP(3) NOT NULL,
    "hora_inicio" TIMESTAMP(3) NOT NULL,
    "hora_fin" TIMESTAMP(3) NOT NULL,
    "version" INTEGER NOT NULL,
    "duracion_total" INTEGER NOT NULL,
    "estado" TEXT NOT NULL,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL,
    "id_programa" INTEGER NOT NULL,
    "id_plantilla" INTEGER,
    "creada_por" INTEGER NOT NULL,

    CONSTRAINT "escaleta_pkey" PRIMARY KEY ("id_escaleta")
);

-- CreateTable
CREATE TABLE "public"."segmento" (
    "id_segmento" SERIAL NOT NULL,
    "orden" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "tipo_contenido" TEXT NOT NULL,
    "descripcion" TEXT,
    "duracion" INTEGER NOT NULL,
    "observaciones" TEXT,
    "id_escaleta" INTEGER NOT NULL,

    CONSTRAINT "segmento_pkey" PRIMARY KEY ("id_segmento")
);

-- CreateTable
CREATE TABLE "public"."presentador" (
    "id_presentador" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'activo',

    CONSTRAINT "presentador_pkey" PRIMARY KEY ("id_presentador")
);

-- CreateTable
CREATE TABLE "public"."invitado" (
    "id_invitado" SERIAL NOT NULL,
    "nombre_invitado" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "cargo" TEXT NOT NULL,
    "contacto" TEXT NOT NULL,

    CONSTRAINT "invitado_pkey" PRIMARY KEY ("id_invitado")
);

-- CreateTable
CREATE TABLE "public"."segmento_presentador" (
    "id_segmento" INTEGER NOT NULL,
    "id_presentador" INTEGER NOT NULL,
    "rol_en_segmento" TEXT NOT NULL,

    CONSTRAINT "segmento_presentador_pkey" PRIMARY KEY ("id_segmento","id_presentador")
);

-- CreateTable
CREATE TABLE "public"."segmento_invitado" (
    "id_segmento" INTEGER NOT NULL,
    "id_invitado" INTEGER NOT NULL,
    "fecha_entrevista" TIMESTAMP(3) NOT NULL,
    "tema" TEXT NOT NULL,

    CONSTRAINT "segmento_invitado_pkey" PRIMARY KEY ("id_segmento","id_invitado","fecha_entrevista")
);

-- CreateTable
CREATE TABLE "public"."presentador_programa" (
    "id_presentador" INTEGER NOT NULL,
    "id_programa" INTEGER NOT NULL,
    "estado" TEXT NOT NULL,

    CONSTRAINT "presentador_programa_pkey" PRIMARY KEY ("id_presentador","id_programa")
);

-- CreateTable
CREATE TABLE "public"."historial" (
    "id_historial" SERIAL NOT NULL,
    "modulo" TEXT NOT NULL,
    "entidad_afectada" TEXT NOT NULL,
    "accion" TEXT NOT NULL,
    "detalle" JSONB NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario" INTEGER NOT NULL,
    "id_escaleta" INTEGER,
    "id_plantilla" INTEGER,

    CONSTRAINT "historial_pkey" PRIMARY KEY ("id_historial")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuario_email_key" ON "public"."usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "rol_nombre_rol_key" ON "public"."rol"("nombre_rol");

-- CreateIndex
CREATE UNIQUE INDEX "permiso_nombre_permiso_key" ON "public"."permiso"("nombre_permiso");

-- AddForeignKey
ALTER TABLE "public"."usuario_rol" ADD CONSTRAINT "usuario_rol_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "public"."usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."usuario_rol" ADD CONSTRAINT "usuario_rol_id_rol_fkey" FOREIGN KEY ("id_rol") REFERENCES "public"."rol"("id_rol") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."usuario_permiso" ADD CONSTRAINT "usuario_permiso_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "public"."usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."usuario_permiso" ADD CONSTRAINT "usuario_permiso_id_permiso_fkey" FOREIGN KEY ("id_permiso") REFERENCES "public"."permiso"("id_permiso") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."rol_permiso" ADD CONSTRAINT "rol_permiso_id_rol_fkey" FOREIGN KEY ("id_rol") REFERENCES "public"."rol"("id_rol") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."rol_permiso" ADD CONSTRAINT "rol_permiso_id_permiso_fkey" FOREIGN KEY ("id_permiso") REFERENCES "public"."permiso"("id_permiso") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."usuario_programa" ADD CONSTRAINT "usuario_programa_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "public"."usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."usuario_programa" ADD CONSTRAINT "usuario_programa_id_programa_fkey" FOREIGN KEY ("id_programa") REFERENCES "public"."programa"("id_programa") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."plantilla" ADD CONSTRAINT "plantilla_creado_por_fkey" FOREIGN KEY ("creado_por") REFERENCES "public"."usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."plantilla" ADD CONSTRAINT "plantilla_id_programa_fkey" FOREIGN KEY ("id_programa") REFERENCES "public"."programa"("id_programa") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."plantilla" ADD CONSTRAINT "plantilla_id_plantilla_origen_fkey" FOREIGN KEY ("id_plantilla_origen") REFERENCES "public"."plantilla"("id_plantilla") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."escaleta" ADD CONSTRAINT "escaleta_id_programa_fkey" FOREIGN KEY ("id_programa") REFERENCES "public"."programa"("id_programa") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."escaleta" ADD CONSTRAINT "escaleta_id_plantilla_fkey" FOREIGN KEY ("id_plantilla") REFERENCES "public"."plantilla"("id_plantilla") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."escaleta" ADD CONSTRAINT "escaleta_creada_por_fkey" FOREIGN KEY ("creada_por") REFERENCES "public"."usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."segmento" ADD CONSTRAINT "segmento_id_escaleta_fkey" FOREIGN KEY ("id_escaleta") REFERENCES "public"."escaleta"("id_escaleta") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."segmento_presentador" ADD CONSTRAINT "segmento_presentador_id_segmento_fkey" FOREIGN KEY ("id_segmento") REFERENCES "public"."segmento"("id_segmento") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."segmento_presentador" ADD CONSTRAINT "segmento_presentador_id_presentador_fkey" FOREIGN KEY ("id_presentador") REFERENCES "public"."presentador"("id_presentador") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."segmento_invitado" ADD CONSTRAINT "segmento_invitado_id_segmento_fkey" FOREIGN KEY ("id_segmento") REFERENCES "public"."segmento"("id_segmento") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."segmento_invitado" ADD CONSTRAINT "segmento_invitado_id_invitado_fkey" FOREIGN KEY ("id_invitado") REFERENCES "public"."invitado"("id_invitado") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."presentador_programa" ADD CONSTRAINT "presentador_programa_id_presentador_fkey" FOREIGN KEY ("id_presentador") REFERENCES "public"."presentador"("id_presentador") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."presentador_programa" ADD CONSTRAINT "presentador_programa_id_programa_fkey" FOREIGN KEY ("id_programa") REFERENCES "public"."programa"("id_programa") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."historial" ADD CONSTRAINT "historial_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "public"."usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."historial" ADD CONSTRAINT "historial_id_escaleta_fkey" FOREIGN KEY ("id_escaleta") REFERENCES "public"."escaleta"("id_escaleta") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."historial" ADD CONSTRAINT "historial_id_plantilla_fkey" FOREIGN KEY ("id_plantilla") REFERENCES "public"."plantilla"("id_plantilla") ON DELETE SET NULL ON UPDATE CASCADE;
