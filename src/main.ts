import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // activeate CORS
  app.enableCors(
    { origin: '*',
      methods: 'GET,PUT,POST,DELETE,PATCH,OPTIONS',
      allowedHeaders: 'Content-Type, Accept, Authorization'
     });
     app.useGlobalPipes(new ValidationPipe());
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
