import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Enable CORS for client-app connections
  app.enableCors({
    origin: '*',
    credentials: true,
  });

  // Prefix routes
  app.setGlobalPrefix('api/v1');

  const port = process.env.PORT || 4000;
  await app.listen(port);
  logger.log(`AuctioX Global Backend running on: http://localhost:${port}/api/v1`);
}

bootstrap();
