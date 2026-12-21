import type { DataSourceOptions } from 'typeorm';

export const databaseConfig: DataSourceOptions = {
  type: 'mysql',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORTA || 3306),
  username: process.env.DB_APP_UTILIZADOR,
  password: process.env.DB_APP_SENHA,
  database: process.env.DB_NOME,
  charset: 'utf8mb4_0900_ai_ci',
  timezone: 'Z',
  supportBigNumbers: true,
  bigNumberStrings: false,
  synchronize: false,
  entities: [],
  logging: false,
  extra: { connectionLimit: Number(process.env.DB_LIGACOES || 10), enableKeepAlive: true },
};
