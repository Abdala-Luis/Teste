import { ArrayMaxSize, ArrayMinSize, IsArray, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { ConsultaPaginada } from '../../partilhado/paginacao';
import { TextoOpcional } from '../../partilhado/validacao/regras';

/** Código de um papel: identificador fixo (igual à regra da procedure). */
export const REGRA_CODIGO_PAPEL = /^[a-z][a-z0-9_.-]{2,59}$/;

/** ?pagina&limite&busca&tipo&permissao */
export class ConsultaPapeisDto extends ConsultaPaginada {
  @IsOptional() @IsIn(['SISTEMA', 'PERSONALIZADO']) tipo?: string;
  @IsOptional() @IsString() @MaxLength(100) permissao?: string;
}

/** Alterar um papel. Nos papéis de sistema, `permissoes` não pode vir (são fixas). */
export class ActualizarPapelDto {
  @IsString() @MinLength(2) @MaxLength(100) nome!: string;
  @TextoOpcional(300) descricao?: string;
  @IsOptional() @IsArray() @ArrayMinSize(1) @ArrayMaxSize(100) @IsString({ each: true }) permissoes?: string[];
}

export class CriarPapelDto {
  @IsString() @Matches(REGRA_CODIGO_PAPEL) codigo!: string;
  @IsString() @MinLength(2) @MaxLength(100) nome!: string;
  @TextoOpcional(300) descricao?: string;
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(100) @IsString({ each: true }) permissoes!: string[];
}
