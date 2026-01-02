import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/app.module';
import { config } from '../utils/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { apiReference } from '@scalar/nestjs-api-reference';
import { AuthService } from '@thallesp/nestjs-better-auth';
import { toNodeHandler } from 'better-auth/node';
import { checkArcjet } from '../utils/arcjet';
import helmet from 'helmet';
import getRawBody from 'raw-body';
import { auth } from '../utils/auth';
import findIp from '@arcjet/ip';
import { Request, Response } from 'express';
import { ConsoleLogger, VersioningType } from '@nestjs/common';
import compression from 'compression';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
    logger: new ConsoleLogger({
      colors: true,
      timestamp: true,
      compact: false,
      json: true,
      prefix: '[Tender Touch API]',
    })
  });
  app.enableCors({
    origin: config.TRUSTED_ORIGINS,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  })
  app.enableVersioning({
    defaultVersion: '1',
    type: VersioningType.URI,
  });
  app.use(compression());
  app.use(helmet());

  const expressApp = app.getHttpAdapter().getInstance();
  const authService = app.get<AuthService>(AuthService);
  const authHandler = toNodeHandler(authService.instance.handler)

  expressApp.all(/^\/api\/auth\/.*/, async (req: Request, res: Response) => {
    const session = await auth.api.getSession({
      headers: Object.fromEntries(Object.entries(req.headers).map(([k, v]) => [k, Array.isArray(v) ? v.join(',') : v ?? '']))
    });
    const userIdOrIp = (session?.user.id ?? findIp(req)) || '127.0.0.1';

    let bodyBuffer: Buffer | null = null;
    let parsedBody: any = null;

    if (req.method === 'POST') {
      try {
        bodyBuffer = await getRawBody(req, {
          length: req.headers['content-length'],
          limit: '1mb',
          encoding: null,
        });

        if (bodyBuffer && bodyBuffer.length > 0) {
          parsedBody = JSON.parse(bodyBuffer.toString('utf8'));
        }
      } catch (error) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ message: 'Invalid request body' }));
      }
    }

    // Run Arcjet
    const decision = await checkArcjet(req, parsedBody, userIdOrIp);

    if (decision.isDenied()) {
      res.setHeader('Content-Type', 'application/json');
      if (decision.reason.isRateLimit()) {
        res.statusCode = 429;
        return res.end(JSON.stringify({
          error: 'Too Many Requests',
          message: 'Rate limit exceeded. Please try again later.',
          retryAfter: decision.reason.reset,
        }));
      }
      if (decision.reason.isEmail()) {
        // Your existing email denial handling...
        let message: string;
        const types = decision.reason.emailTypes;
        if (types.includes('INVALID')) {
          message = 'Email address format is invalid.';
        } else if (types.includes('DISPOSABLE')) {
          message = 'Disposable email addresses are not allowed.';
        } else if (types.includes('NO_MX_RECORDS')) {
          message = 'Email domain does not exist or cannot receive mail.';
        } else {
          message = 'The provided email address is not accepted.';
        }
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: 'Bad Request', message }));
      }
      res.statusCode = 403;
      return res.end(JSON.stringify({
        error: 'Forbidden',
        message: 'Access denied by security policy.',
      }));
    }

    // FIX: Attach the buffer back to the request in a way Better Auth expects
    if (bodyBuffer) {
      // 1. Re-inject for standard stream readers
      (req as any).unshift(bodyBuffer);

      // 2. Set the body property directly so Fetch-based adapters 
      // don't try to re-read the disturbed stream
      (req as any).body = parsedBody;
    }

    // Call the handler
    return authHandler(req, res);
  });

  expressApp.use(require('express').json());
  app.setGlobalPrefix('api');

  const apiConfig = new DocumentBuilder()
    .setTitle('Tender Touch API')
    .setDescription('TenderTouch is an on-demand marketplace connecting verified cleaners and caregivers with users across Nigeria. This backend service handles AI-driven matching, secure payments via mobile money, real-time tracking, and a comprehensive educational certification system.')
    .setVersion('1.0')
    .addTag('tender-touch-api')
    .build()

  const document = SwaggerModule.createDocument(app, apiConfig)

  app.use('/api/openapi.json', (req, res) => {
    res.json(document);
  });

  app.use('/docs', apiReference({
    pageTitle: 'Tender Touch API Documentation',
    sources: [
      { url: '/api/openapi.json', title: 'Application API' },
      { url: '/api/auth/open-api/generate-schema', title: 'Authentication API' },
    ],
  }));

  await app.listen(process.env.PORT ?? 4000);
}

bootstrap();
