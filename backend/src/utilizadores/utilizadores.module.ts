import { Module } from '@nestjs/common';
import { UtilizadoresController } from './controllers/utilizadores.controller';
import { UtilizadoresService } from './services/utilizadores.service';
import { EmailModule } from '../email/email.module';
import { AuthModule } from '../auth/auth.module';
import { ContaService } from './services/conta.service';

@Module({ imports: [EmailModule, AuthModule], controllers: [UtilizadoresController], providers: [UtilizadoresService, ContaService] })
export class UtilizadoresModule {}
