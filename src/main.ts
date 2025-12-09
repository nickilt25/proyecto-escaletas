import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AuditInterceptor } from './historial/audit.interceptor';
import { HistorialService } from './historial/historial.service';
import { ThrottlerGuard } from '@nestjs/throttler';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 🟦 Global Rate Limit
  app.useGlobalGuards(app.get(ThrottlerGuard));

  // 🟧 Auditoría global
  const historialService = app.get(HistorialService);
  app.useGlobalInterceptors(new AuditInterceptor(historialService));

  // 🟨 Validaciones DTO
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // 🟩 CORS para tu Frontend (Vite)
  app.enableCors({
    origin: ['http://localhost:5173'],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // 🟫 Swagger
  const config = new DocumentBuilder()
    .setTitle('API Escaletas TVU')
    .setDescription('Sistema completo de gestión de escaletas y programas TVU')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  // 🟪 Arrancar
  await app.listen(3000);
  console.log('🚀 Backend listo en http://localhost:3000');
  console.log('📘 Swagger en http://localhost:3000/docs');
}

bootstrap();
