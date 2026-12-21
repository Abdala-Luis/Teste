import { applyDecorators } from '@nestjs/common';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { compare, hash, hashSync } from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';

/** Regra única de senha da aplicação: 6 a 8 caracteres, com letras e números. */
export const SENHA_MINIMO = 6;
export const SENHA_MAXIMO = 8;

export const SenhaForte = () =>
  applyDecorators(
    IsString(),
    MinLength(SENHA_MINIMO),
    MaxLength(SENHA_MAXIMO),
    Matches(/[A-Za-zÀ-ÿ]/),
    Matches(/\d/),
  );

const CUSTO_BCRYPT = 12;

/** Hash fictício para evitar revelar se uma conta existe durante o login. */
const HASH_FICTICIO = hashSync(
  randomBytes(16).toString('hex'),
  CUSTO_BCRYPT,
);

/** Gera hash seguro da senha. */
export const gerarHashSenha = (senha: string) =>
  hash(senha, CUSTO_BCRYPT);

/** Compara a senha com o hash guardado. */
export const compararSenha = (
  senha: string,
  hashGuardado: string | null | undefined,
) => compare(senha, hashGuardado || HASH_FICTICIO);

/** SHA-256 de tokens e identificadores de sessão. */
export const hashToken = (valor: string) =>
  createHash('sha256').update(valor).digest('hex');