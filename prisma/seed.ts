import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Crear roles base
  const roles = ['Administrador', 'Productor', 'Presentador', 'Invitado'];
  for (const nombre of roles) {
    await prisma.rol.upsert({
      where: { nombre_rol: nombre },
      update: {},
      create: { nombre_rol: nombre, descripcion: `Rol ${nombre}` },
    });
  }

  // Crear permisos base
  const permisos = [
    'crear_usuario', 'editar_usuario', 'eliminar_usuario',
    'crear_plantilla', 'editar_plantilla', 'eliminar_plantilla',
    'crear_escaleta', 'editar_escaleta', 'exportar_escaleta'
  ];
  for (const p of permisos) {
    await prisma.permiso.upsert({
      where: { nombre_permiso: p },
      update: {},
      create: { nombre_permiso: p },
    });
  }

  // Obtener rol Administrador
  const adminRole = await prisma.rol.findUnique({ where: { nombre_rol: 'Administrador' } });
  if (!adminRole) {
    throw new Error('No se pudo encontrar el rol Administrador. Verifica que exista en la base de datos.');
  }

  // Asignar permisos al rol Administrador
  const allPerms = await prisma.permiso.findMany();
  for (const perm of allPerms) {
    await prisma.rolPermiso.upsert({
      where: { id_rol_id_permiso: { id_rol: adminRole.id_rol, id_permiso: perm.id_permiso } },
      update: {},
      create: { id_rol: adminRole.id_rol, id_permiso: perm.id_permiso },
    });
  }

  // Crear usuario administrador
  const passwordHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@tvu.com' },
    update: {},
    create: {
      nombre: 'Admin',
      apellido: 'TVU',
      email: 'admin@tvu.com',
      contraseña: passwordHash,
    },
  });

  // Asignar rol Administrador al usuario admin
  await prisma.usuarioRol.upsert({
    where: { id_usuario_id_rol: { id_usuario: admin.id_usuario, id_rol: adminRole.id_rol } },
    update: {},
    create: { id_usuario: admin.id_usuario, id_rol: adminRole.id_rol },
  });

  console.log('✅ Seed completado correctamente.');
}

main()
  .catch((e) => {
    console.error('❌ Error ejecutando seed:', e);
    process.exit(1);
  })
  .finally(async () => await prisma.$disconnect());
