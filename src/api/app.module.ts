import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { config } from 'src/config';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: config.DB_URI,
      autoLoadEntities: true,
      synchronize: config.DB_SYNC,
    }),
    AdminModule,
  ],
})
export class AppModule {}
