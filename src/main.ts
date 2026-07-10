import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AppConfig } from './config/configuration';
import { swaggerCustomCss } from './config/swagger-theme';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  const port = configService.get<AppConfig['port']>('port')!;
  const apiPrefix = configService.get<AppConfig['apiPrefix']>('apiPrefix')!;
  const swaggerEnabled =
    configService.get<AppConfig['swaggerEnabled']>('swaggerEnabled');

  app.setGlobalPrefix(apiPrefix);
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  if (swaggerEnabled) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('EN2H Booking Platform API')
      .setDescription('REST API for managing services and customer bookings.')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('auth', 'Registration, login, and token management')
      .addTag('services', 'Service catalog management (authenticated)')
      .addTag('bookings', 'Customer booking lifecycle')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
      swaggerOptions: { persistAuthorization: true },
      customCss: swaggerCustomCss,
      customSiteTitle: 'EN2H Booking Platform — API Docs',
    });
  }

  await app.listen(port);

  console.log(
    `Application is running on: http://localhost:${port}/${apiPrefix}`,
  );
}
void bootstrap();
