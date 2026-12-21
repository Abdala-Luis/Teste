import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Put, Query, Res } from '@nestjs/common';
import { Permissao, UtilizadorActual } from '../../auth/decoradores';
import type { UtilizadorAutenticado } from '../../auth/tipos';
import { ok } from '../../partilhado/resposta';
import { ConsultaUtilizadoresDto, CriarUtilizadorDto, EstadoUtilizadorDto, GuardarUtilizadorDto } from '../dto/utilizadores.dto';
import { UtilizadoresService } from '../services/utilizadores.service';
import { ContaService } from '../services/conta.service';
import { ActualizarContaDto } from '../dto/conta.dto';

/** Utilizadores. Ver exige users.read; alterar exige users.write. */
@Controller()
export class UtilizadoresController {
  constructor(private readonly s: UtilizadoresService, private readonly conta: ContaService) {}

  @Get('users')
  @Permissao('users.read')
  async listar(@UtilizadorActual() u: UtilizadorAutenticado, @Query() c: ConsultaUtilizadoresDto) {
    return ok(await this.s.listar(u, c));
  }

  @Get('users/summary')
  @Permissao('users.read')
  async resumo(@UtilizadorActual() u: UtilizadorAutenticado) {
    return ok(await this.s.resumo(u));
  }

  @Get('users/departments')
  @Permissao('users.read')
  async departamentos(@UtilizadorActual() u: UtilizadorAutenticado) {
    return ok(await this.s.departamentos(u));
  }

  @Get('users/:id')
  @Permissao('users.read')
  async obter(@UtilizadorActual() u: UtilizadorAutenticado, @Param('id', ParseIntPipe) id: number) {
    return ok(await this.s.obter(u, id));
  }

  @Post('users')
  @Permissao('users.write')
  async criar(@UtilizadorActual() u: UtilizadorAutenticado, @Body() d: CriarUtilizadorDto) {
    return ok(await this.s.criar(u, d));
  }

  @Put('users/:id')
  @Permissao('users.write')
  async actualizar(@UtilizadorActual() u: UtilizadorAutenticado, @Param('id', ParseIntPipe) id: number, @Body() d: GuardarUtilizadorDto) {
    return ok(await this.s.actualizar(u, id, d));
  }

  @Post('users/:id/status')
  @HttpCode(200)
  @Permissao('users.write')
  async estado(@UtilizadorActual() u: UtilizadorAutenticado, @Param('id', ParseIntPipe) id: number, @Body() d: EstadoUtilizadorDto) {
    return ok(await this.s.alterarEstado(u, id, d.estado));
  }

  @Delete('users/:id')
  @Permissao('users.write')
  async eliminar(@UtilizadorActual() u: UtilizadorAutenticado, @Param('id', ParseIntPipe) id: number) {
    await this.s.eliminar(u, id);
    return ok(null);
  }

  @Post('users/:id/restore')
  @HttpCode(200)
  @Permissao('users.write')
  async restaurar(@UtilizadorActual() u: UtilizadorAutenticado, @Param('id', ParseIntPipe) id: number) {
    return ok(await this.s.restaurar(u, id));
  }

  @Get('auth/me')
  async obterConta(@UtilizadorActual() u: UtilizadorAutenticado) { return ok(await this.conta.obter(u)); }

  @Patch('auth/me')
  async actualizarConta(@UtilizadorActual() u: UtilizadorAutenticado, @Body() d: ActualizarContaDto) {
    return ok(await this.conta.actualizar(u, d));
  }

  @Post('auth/change-password')
  @HttpCode(200)
  @Permissao('account.password')
  async alterarSenha(@UtilizadorActual() u: UtilizadorAutenticado) {
    await this.conta.pedirAlteracaoSenha(u);
    return ok(null);
  }
}
