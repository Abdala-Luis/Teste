import { applyDecorators } from '@nestjs/common';
import { IsOptional, IsString, Matches, MaxLength, ValidateIf } from 'class-validator';

/** Telefone: dígitos e espaços, com + opcional (ex.: +258 84 123 4567). Igual à regra das procedures. */
export const REGRA_TELEFONE = /^\+?[0-9][0-9 ]{6,19}$/;

/** Texto opcional: '' ou ausente significa "sem valor" e não é validado. */
const preenchido = (campo: string) => (o: Record<string, unknown>) => o[campo] !== undefined && o[campo] !== null && o[campo] !== '';

export const TelefoneOpcional = () =>
  applyDecorators(IsOptional(), IsString(), ValidateIf(preenchido('telefone')), Matches(REGRA_TELEFONE), MaxLength(30));

export const TextoOpcional = (maximo: number) => applyDecorators(IsOptional(), IsString(), MaxLength(maximo));
