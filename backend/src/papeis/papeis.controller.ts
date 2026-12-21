import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { Permissao, UtilizadorActual } from '../auth/decoradores';
import type { UtilizadorAutenticado } from '../auth/tipos';
import { ok } from '../partilhado/resposta';
import { ActualizarPapelDto, ConsultaPapeisDto, CriarPapelDto } from './dto/papeis.dto';
import { PapeisService } from './papeis.service';

/** Papéis (perfis). Ver exige roles.read; alterar exige roles.write. */
@Controller('roles')
export class PapeisController {
  constructor(private readonly s: PapeisService) {}

  @Get()
  @Permissao('roles.read')
  async listar(@UtilizadorActual() u: UtilizadorAutenticado, @Query() c: ConsultaPapeisDto) {
    return ok(await this.s.listar(u, c));
  }

  /** Lista curta para o formulário de utilizador (quem gere utilizadores precisa de escolher o perfil). */
  @Get('options')
  @Permissao('users.read')
  async opcoes(@UtilizadorActual() u: UtilizadorAutenticado) {
    return ok(await this.s.opcoes(u));
  }

  @Get('permissions')
  @Permissao('roles.read')
  async catalogo(@UtilizadorActual() u: UtilizadorAutenticado) {
    return ok(await this.s.catalogo(u));
  }

  @Post()
  @Permissao('roles.write')
  async criar(@UtilizadorActual() u: UtilizadorAutenticado, @Body() d: CriarPapelDto) {
    return ok(await this.s.criar(u, d));
  }

  @Put(':id')
  @Permissao('roles.write')
  async actualizar(@UtilizadorActual() u: UtilizadorAutenticado, @Param('id', ParseIntPipe) id: number, @Body() d: ActualizarPapelDto) {
    return ok(await this.s.actualizar(u, id, d));
  }

  @Delete(':id')
  @Permissao('roles.write')
  async eliminar(@UtilizadorActual() u: UtilizadorAutenticado, @Param('id', ParseIntPipe) id: number) {
    await this.s.eliminar(u, id);
    return ok(null);
  }
}
