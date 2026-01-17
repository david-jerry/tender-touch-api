import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/app.module';
import { config } from '../utils/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import { AuthService } from '@thallesp/nestjs-better-auth';
import { toNodeHandler } from 'better-auth/node';
import { checkArcjet } from '../utils/arcjet';
import helmet from 'helmet';
import getRawBody from 'raw-body';
import findIp from '@arcjet/ip';
import { Request, Response } from 'express';
import { ConsoleLogger, VersioningType } from '@nestjs/common';
import compression from 'compression';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false, // Required for getRawBody & Arcjet
    logger: new ConsoleLogger({
      colors: true,
      timestamp: true,
      prefix: '[Tender Touch API]',
    })
  });

  // 1. Core Global Middlewares
  app.enableCors({
    origin: config.TRUSTED_ORIGINS,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  app.setGlobalPrefix('api'); // Set this BEFORE routes

  app.enableVersioning({
    defaultVersion: '1',
    type: VersioningType.URI,
  });

  app.use(compression());
  app.use(helmet({
    contentSecurityPolicy: false, // Often required for Swagger/Scalar UI to load scripts
  }));

  const expressApp = app.getHttpAdapter().getInstance();
  const authService = app.get<AuthService>(AuthService);
  const authInstance = authService.instance;
  const authHandler = toNodeHandler(authInstance.handler);

  // 2. Auth Route with Arcjet Protection
  // Note: Since prefix is 'api', this matches /api/auth/...
  expressApp.all(/^\/api\/auth\/.*/, async (req: Request, res: Response) => {
    // 1. Identify User or IP for Arcjet characteristics
    const session = await authInstance.api.getSession({
      headers: Object.fromEntries(Object.entries(req.headers).map(([k, v]) => [k, Array.isArray(v) ? v.join(',') : v ?? '']))
    }).catch(() => null);

    const userIdOrIp = session?.user.id || findIp(req) || '127.0.0.1';

    let bodyBuffer: Buffer | null = null;
    let parsedBody: any = null;

    // 2. Capture the Raw Body (Required because Arcjet/BetterAuth both consume streams)
    if (req.method === 'POST') {
      try {
        bodyBuffer = await getRawBody(req, {
          length: req.headers['content-length'],
          limit: '1mb',
        });
        if (bodyBuffer?.length) {
          parsedBody = JSON.parse(bodyBuffer.toString('utf8'));
        }
      } catch (error) {
        return res.status(400).json({ message: 'Invalid request body' });
      }
    }

    // 3. Execute your specific checkArcjet logic
    const decision = await checkArcjet(req, parsedBody, userIdOrIp);

    // 4. Handle Denials
    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return res.status(429).json({
          error: 'Too Many Requests',
          message: 'Rate limit exceeded. Please try again later.',
          retryAfter: decision.reason.reset,
        });
      }

      console.log(decision.reason);

      if (decision.reason.isEmail()) {
        let message = 'The provided email address is not accepted.';
        const types = decision.reason.emailTypes;
        if (types.includes('INVALID')) message = 'Email format is invalid.';
        if (types.includes('DISPOSABLE')) message = 'Disposable emails are not allowed.';
        if (types.includes('NO_MX_RECORDS')) message = 'Email domain does not exist.';

        return res.status(400).json({ error: 'Bad Request', message });
      }

      return res.status(403).json({
        error: 'Forbidden',
        message: 'Access denied by security policy.',
      });
    }

    if (bodyBuffer) {
      (req as any).unshift(bodyBuffer);
      (req as any).body = parsedBody;
    }

    return authHandler(req, res);
  });

  // 3. Re-enable JSON body parsing for standard NestJS Controllers AFTER the manual route
  const express = require('express');
  expressApp.use(express.json());
  expressApp.use(express.urlencoded({ extended: true }));

  // 4. Swagger & Scalar Documentation
  const apiConfig = new DocumentBuilder()
    .setTitle('Tender Touch API')
    .setDescription('verified cleaners and caregivers marketplace.')
    .setVersion('1.0')
    .addBearerAuth() // Added for Better Auth JWT support
    .build();

  const document = SwaggerModule.createDocument(app, apiConfig);
  app.use('/api/openapi.json', (req, res) => {
    res.json(document);
  });

  // Scalar Reference configuration
  app.use('/docs', apiReference({
    pageTitle: 'Tender Touch API Documentation',
    title: 'Tender Touch API Documentation',
    darkMode: true,
    forceDarkModeState: "dark",
    theme: "mars",
    sources: [
      { url: '/api/openapi.json', title: 'Application API' },
      { url: '/api/auth/open-api/generate-schema', title: 'Authentication API' },
    ],
  }));

  await app.listen(process.env.PORT ?? 4000);
}

bootstrap();