import 'reflect-metadata';
require('dotenv').config({ path: process.env.ENV_FILE || '../.env' });
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import express from 'express';
import { AppModule } from './app.module';
import { FiltroErros } from './partilhado/erros/filtro-erros';
import { criarPipeValidacao } from './partilhado/validacao/pipe-validacao';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());
  if (!process.env.APP_URL) throw new Error('APP_URL tem de estar configurado.');
  app.enableCors({ origin: process.env.APP_URL, credentials: true });
  app.useGlobalPipes(criarPipeValidacao());
  app.useGlobalFilters(new FiltroErros());
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  await app.listen(Number(process.env.API_PORTA || 4000));
}
bootstrap();
