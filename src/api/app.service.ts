import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

export class Application {
  static async start() {
    const app = await NestFactory.create(AppModule);
    await app.listen(3000, () => console.log('Server runnning on port: ', 3000));
  }
}
