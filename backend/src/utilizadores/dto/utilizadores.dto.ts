import { Type } from 'class-transformer';
import { IsEmail, IsIn, IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';
import { ConsultaPaginada } from '../../partilhado/paginacao';
import { TelefoneOpcional, TextoOpcional } from '../../partilhado/validacao/regras';

/** ?pagina&limite&busca&estado&papelId&departamento&ordem */
export class ConsultaUtilizadoresDto extends ConsultaPaginada {
  /** Estado da conta: omisso = todos. */
  @IsOptional() @IsIn(['ACTIVO', 'SUSPENSO']) estado?: string;
  /** TODOS, NAO (omisso) ou SIM. */
  @IsOptional() @IsIn(['TODOS', 'SIM', 'NAO']) eliminado?: string;
  /** 0 = sem perfil. */
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) papelId?: number;
  @IsOptional() @IsString() @MaxLength(100) departamento?: string;
  @IsOptional() @IsIn(['NOME', 'RECENTES', 'ACESSO']) ordem?: string;
}

/** Dados editáveis de um utilizador (PUT substitui todos). papelId 0 ou omisso = sem perfil. */
export class GuardarUtilizadorDto {
  @IsString() @MinLength(2) @MaxLength(160) nome!: string;
  @IsEmail() @MaxLength(254) email!: string;
  @TelefoneOpcional() telefone?: string;
  @TextoOpcional(100) cargo?: string;
  @TextoOpcional(100) departamento?: string;
  @IsOptional() @IsInt() @Min(0) papelId?: number;
}

export class CriarUtilizadorDto extends GuardarUtilizadorDto {
  @IsOptional() @IsIn(['ACTIVO', 'SUSPENSO']) estado?: string;
}

export class EstadoUtilizadorDto {
  @IsIn(['ACTIVO', 'SUSPENSO']) estado!: 'ACTIVO' | 'SUSPENSO';
}
