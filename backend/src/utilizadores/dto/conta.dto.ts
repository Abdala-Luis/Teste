import { IsIn, IsOptional, IsString, MaxLength, Matches, MinLength } from 'class-validator';
import { TelefoneOpcional } from '../../partilhado/validacao/regras';

/** Dados que o próprio utilizador pode alterar. Cargo e departamento são geridos pelo administrador. */
export class ActualizarContaDto {
  @IsString() @MinLength(2) @MaxLength(160) nome!: string;
  @TelefoneOpcional() telefone?: string;
  @IsOptional() @IsIn(['pt', 'en']) idioma?: 'pt' | 'en';
  @IsOptional() @IsString() @MaxLength(1400000) @Matches(/^data:image\/(png|jpeg|webp);base64,/) fotoPerfil?: string;
}
