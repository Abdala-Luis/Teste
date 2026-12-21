import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { PapeisModule } from './papeis/papeis.module';
import { UtilizadoresModule } from './utilizadores/utilizadores.module';

@Module({ imports: [DatabaseModule, AuthModule, UtilizadoresModule, PapeisModule] })
export class AppModule {}
