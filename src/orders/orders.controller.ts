import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe,
  Patch, Post, Query, Req, UseGuards
} from "@nestjs/common";
import {
  ApiBadRequestResponse, ApiBearerAuth, ApiBody, ApiConflictResponse, ApiCreatedResponse,
  ApiNoContentResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam,
  ApiTags, ApiUnauthorizedResponse
} from "@nestjs/swagger";
import { JwtGuard, type AuthRequest } from "../auth/jwt.guard";
import { CreateOrderDto } from "./dto/create-order.dto";
import { FiltersDto } from "./dto/filters.dto";
import { UpdateOrderDto } from "./dto/update-order.dto";
import { OrdersService } from "./services/orders.service";

@ApiTags("Pedidos")
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: "Token ausente, inválido ou expirado" })
@ApiBadRequestResponse({ description: "Confira o formato dos campos enviados" })
@Controller("orders")
@UseGuards(JwtGuard)
export class OrdersController {
  constructor(private orders: OrdersService) { }

  @Post()
  @ApiOperation({ summary: "Criar pedido", description: "O número é automático e o status inicial é PENDING. Informe os preços em centavos." })
  @ApiCreatedResponse({ description: "Pedido criado com cliente, endereço e itens" })
  @ApiConflictResponse({ description: "Documento já vinculado a outro nome" })
  create(@Body() body: CreateOrderDto, @Req() request: AuthRequest) {
    return this.orders.create(body, request.operatorId);
  }

  @Get()
  @ApiOperation({ summary: "Listar e filtrar pedidos" })
  @ApiOkResponse({ description: "Lista paginada com data, page, limit, total e totalPages" })
  list(@Query() query: FiltersDto, @Req() request: AuthRequest) {
    return this.orders.list(query, request.operatorId);
  }

  @Get(":id")
  @ApiOperation({ summary: "Consultar pedido" })
  @ApiParam({ name: "id", format: "uuid", description: "UUID retornado na criação ou listagem" })
  @ApiNotFoundResponse({ description: "Pedido inexistente ou excluído" })
  @ApiOkResponse({ description: "Pedido com cliente, endereço e itens ativos" })
  one(@Param("id", ParseUUIDPipe) id: string, @Req() request: AuthRequest) {
    return this.orders.one(id, request.operatorId);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Alterar campos do pedido" })
  @ApiParam({ name: "id", format: "uuid", description: "UUID retornado na criação ou listagem" })
  @ApiNotFoundResponse({ description: "Pedido inexistente ou excluído" })
  @ApiBody({
    type: UpdateOrderDto,
    description: "Envie somente os campos que deseja alterar. Cada item pode participar de uma única operação.",
    examples: {
      status: { summary: "Alterar o status", value: { status: "IN_TRANSIT" } },
      endereco: { summary: "Corrigir o número e limpar o complemento", value: { address: { number: "50B", complement: null } } },
      itens: { summary: "Adicionar um item", value: { items: { add: [{ description: "Caneta", priceCents: 350 }] } } }
    }
  })
  @ApiOkResponse({ description: "Pedido atualizado" })
  @ApiConflictResponse({ description: "Documento já vinculado a outro nome" })
  edit(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: UpdateOrderDto,
    @Req() request: AuthRequest
  ) {
    return this.orders.edit(id, body, request.operatorId);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Excluir pedido" })
  @ApiParam({ name: "id", format: "uuid", description: "UUID retornado na criação ou listagem" })
  @ApiNotFoundResponse({ description: "Pedido inexistente ou excluído" })
  @ApiNoContentResponse({ description: "Pedido removido das consultas, com histórico preservado" })
  @HttpCode(204)
  remove(@Param("id", ParseUUIDPipe) id: string, @Req() request: AuthRequest) {
    return this.orders.remove(id, request.operatorId);
  }
}
