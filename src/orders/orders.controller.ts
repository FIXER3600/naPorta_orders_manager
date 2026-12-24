import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe,
  Patch, Post, Query, Req, UseGuards
} from "@nestjs/common";
import { JwtGuard, type AuthRequest } from "../auth/jwt.guard";
import { CreateOrderDto } from "./dto/create-order.dto";
import { FiltersDto } from "./dto/filters.dto";
import { UpdateOrderDto } from "./dto/update-order.dto";
import { OrdersService } from "./services/orders.service";

@Controller("orders")
@UseGuards(JwtGuard)
export class OrdersController {
  constructor(private orders: OrdersService) { }

  @Post()
  create(@Body() body: CreateOrderDto, @Req() request: AuthRequest) {
    return this.orders.create(body, request.operatorId);
  }

  @Get()
  list(@Query() query: FiltersDto) { return this.orders.list(query); }

  @Get(":id")
  one(@Param("id", ParseUUIDPipe) id: string) { return this.orders.one(id); }

  @Patch(":id")
  edit(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: UpdateOrderDto,
    @Req() request: AuthRequest
  ) {
    return this.orders.edit(id, body, request.operatorId);
  }

  @Delete(":id") @HttpCode(204)
  remove(@Param("id", ParseUUIDPipe) id: string, @Req() request: AuthRequest) {
    return this.orders.remove(id, request.operatorId);
  }
}
