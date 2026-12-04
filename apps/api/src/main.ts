import helmet from '@fastify/helmet';
import fastifyRateLimiter from '@fastify/rate-limit';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import * as fs from 'fs';
import * as path from 'path';
import multipart from '@fastify/multipart'

import { AppModule } from './app.module';

/**
 * The endpoint for open api ui
 * @type {string}
 */
export const OPEN_API_ROOT = 'api/v1/docs';
/**
 * The name given to the api
 * @type {string}
 */
export const OPEN_API_NAME = 'API';
/**
 * A short description for api
 * @type {string}
 */
export const OPEN_API_DESCRIPTION = 'API Description';
/**
 * Current version of the api
 * @type {string}
 */
export const OPEN_API_CURRENT_VERSION = '1.0';
// console.log('AAAAAAA:',process.env.AWS_S3_UPLOAD_FILE_SIZE)
const ssl = process.env.SSL === 'true' ? true : false;
  let httpsOptions = null;
  if (ssl) {
    const keyPath = process.env.SSL_KEY_PATH || '';
    const certPath = process.env.SSL_CERT_PATH || '';
    httpsOptions = {
      //key: fs.readFileSync(path.join(__dirname, keyPath)),
     //cert: fs.readFileSync(path.join(__dirname, certPath)),
     key: fs.readFileSync(keyPath),
     cert: fs.readFileSync(certPath),
    };
  }

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: process.env.APP_ENV === 'development' , https: httpsOptions}),
  );

  const options = new DocumentBuilder()
    .setTitle(OPEN_API_NAME)
    .setBasePath('api')
    .setDescription(OPEN_API_DESCRIPTION)
    .setVersion(OPEN_API_CURRENT_VERSION)
    .addBearerAuth()
    .build();

  app.enableCors();
  app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        'script-src-attr': ["'unsafe-inline'"],
      },
    },
  });
  app.register(fastifyRateLimiter, {
    max: 100,
    timeWindow: '1 minute',
  });
  app.useGlobalPipes(new ValidationPipe());

  // multipart enable
  //app.register(multipart);
  app.register(multipart, {
    limits: {
      fieldNameSize: 100, // Max field name size in bytes
      fieldSize: 1000000, // Max field value size in bytes
      fields: 10,         // Max number of non-file fields
      fileSize: Number(process.env.AWS_S3_UPLOAD_FILE_SIZE || '5' ) * 1000000 ,  // 25000000  For multipart forms, the max file size
      files: 5,           // Max number of file fields
      headerPairs: 2000,   // Max number of header key=>value pairs
    },
  });

  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);

  const document = SwaggerModule.createDocument(app, options);
  SwaggerModule.setup(OPEN_API_ROOT, app, document);

  const port = process.env.PORT || 3000;
  const hostname = process.env.HOSTNAME || 'localhost';

  await app.listen(port, '0.0.0.0');
  const address =
      'http' + (ssl ? 's' : '') + '://' + hostname + ':' + port;
  Logger.log(
    `🚀 Application is running on: ${address}/${globalPrefix}`,
  );
}

bootstrap();
