import { join } from 'path';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Request, Response } from 'express';
import helmet from 'helmet';
import compression from 'compression';
import { AppModule } from './app.module';
import { AppConfig } from './config/configuration';
import { swaggerCustomCss } from './config/swagger-theme';
import { buildLandingPageHtml } from './config/landing-page';
import { faviconSvg } from './config/favicon';
import { TrimPipe } from './common/pipes/trim.pipe';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);

  const port = configService.get<AppConfig['port']>('port')!;
  const apiPrefix = configService.get<AppConfig['apiPrefix']>('apiPrefix')!;
  const swaggerEnabled =
    configService.get<AppConfig['swaggerEnabled']>('swaggerEnabled');

  app.use(
    helmet({
      // The landing page and the Swagger theme both rely on a small
      // first-party inline <script>/<style> block (no user input is ever
      // interpolated into them), so the default CSP — which blocks all
      // inline script/style — is relaxed just for those two directives.
      // Every other helmet protection (frame options, no-sniff, HSTS,
      // referrer policy, etc.) stays at its default.
      contentSecurityPolicy: {
        directives: {
          ...helmet.contentSecurityPolicy.getDefaultDirectives(),
          'script-src': ["'self'", "'unsafe-inline'"],
          'style-src': ["'self'", "'unsafe-inline'"],
        },
      },
    }),
  );
  app.use(compression());
  app.setGlobalPrefix(apiPrefix);
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.enableCors();
  app.useGlobalPipes(
    new TrimPipe(),
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Landing page + Postman download live outside the versioned /api prefix
  // so they're reachable at the site root.
  app.getHttpAdapter().get('/', (_req: Request, res: Response) => {
    res.type('html').send(buildLandingPageHtml(`${apiPrefix}/v1`));
  });
  app.getHttpAdapter().get('/favicon.svg', (_req: Request, res: Response) => {
    res.type('image/svg+xml').send(faviconSvg);
  });
  app
    .getHttpAdapter()
    .get('/postman-collection.json', (_req: Request, res: Response) => {
      res.download(
        join(
          process.cwd(),
          'postman',
          'EN2H-Booking-Platform.postman_collection.json',
        ),
        'EN2H-Booking-Platform.postman_collection.json',
      );
    });

  if (swaggerEnabled) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('EN2H Booking Platform API')
      .setDescription(
        'REST API for managing services and customer bookings. ' +
          '[&larr; Back to overview](/)',
      )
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
      customfavIcon: '/favicon.svg',
    });
  }

  await app.listen(port);

  console.log(
    `Application is running on: http://localhost:${port}/${apiPrefix}/v1`,
  );
}
void bootstrap();
