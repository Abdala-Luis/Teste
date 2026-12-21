import { IsBoolean, IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { SenhaForte } from './senha';

export class LoginDto {
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @MinLength(1) @MaxLength(128) password!: string;
}

export class RecuperarSenhaDto {
  @IsEmail() @MaxLength(254) email!: string;
}

export class RedefinirSenhaDto {
  @IsString() @MinLength(40) @MaxLength(128) token!: string;
  @SenhaForte() password!: string;
}

export class VerificarTokenDto {
  @IsString() @MinLength(40) @MaxLength(128) token!: string;
}

export class ConcluirVerificacaoDispositivoDto extends VerificarTokenDto {
  @IsBoolean() confiar!: boolean;
}
