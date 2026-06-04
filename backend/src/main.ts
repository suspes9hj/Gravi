import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { CustomLogger } from './common/logger/custom-logger'; 

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  
  app.useLogger(new CustomLogger());

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  
  
  const logger = new CustomLogger('Bootstrap');
  logger.log(` Application is running on: http://localhost:${port}`);
}
bootstrap();