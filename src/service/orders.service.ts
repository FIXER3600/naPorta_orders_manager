import {
  BadRequestException, ConflictException, Injectable, NotFoundException
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { DataSource, EntityManager } from "typeorm";
import { AddressDto, CreateOrderDto, CustomerDto, FiltersDto, ItemDto, UpdateOrderDto } from "../dto";
import { Customer } from "../entities/customer.entity";
import { OrderItem } from "../entities/order-item.entity";
import { Order } from "../entities/order.entity";
import { OrderAddress } from "../entities/order-address.entity";



export function interval(from?: string, to?: string) {
  if (from && to && from > to)
    throw new BadRequestException("A data inicial deve vir antes ou no mesmo dia da final");
  const midnight = (date: string) => new Date(date + "T00:00:00.000Z");
  const start = from ? midnight(from) : undefined;
  const end = to ? midnight(to) : undefined;
  if (end) end.setUTCDate(end.getUTCDate() + 1);
  return { start, end };
}

@Injectable()
export class OrdersService {
  constructor(private db: DataSource) {}

  private async customer(manager: EntityManager, input: CustomerDto) {
    const document = input.document;
    const name = input.name.trim();
    await manager.createQueryBuilder().insert().into(Customer)
      .values({ document, name }).orIgnore().execute();
    const customer = await manager.findOneByOrFail(Customer, { document });
    if (customer.name !== name)
      throw new ConflictException("Documento já vinculado a outro nome");
    return customer;
  }

  private address(input: AddressDto) {
    return { ...input, complement: input.complement ?? null };
  }

  private async insertItems(manager: EntityManager, id: string, items: ItemDto[]) {
    await manager.insert(OrderItem, items.map((item, index) => ({
      ...item, position: index + 1, order: { id }
    })));
  }

  async create(input: CreateOrderDto, operatorId: string) {
    return this.db.transaction(async manager => {
      const customer = await this.customer(manager, input.customer);
      const id = randomUUID();
      await manager.insert(Order, {
        id, customer, createdBy: { id: operatorId }, deliveryDate: input.deliveryDate
      });
      await manager.insert(OrderAddress, { ...this.address(input.address), order: { id } });
      await this.insertItems(manager, id, input.items);
      return this.one(id, manager);
    });
  }

  async list(filters: FiltersDto) {
    const { start, end } = interval(filters.from, filters.to);
    const page = Number(filters.page), limit = Number(filters.limit);
    const query = this.db.getRepository(Order).createQueryBuilder("o")
      .innerJoin("o.customer", "c")
      .select(["o.id", "o.number", "o.status", "o.deliveryDate", "o.createdAt", "c.id", "c.name"]);
    if (filters.number) {
      const number = Number(filters.number);
      if (number > 2147483647) throw new BadRequestException("Número fora do intervalo");
      query.andWhere("o.number = :number", { number });
    }
    if (filters.status) query.andWhere("o.status = :status", { status: filters.status });
    if (start) query.andWhere("o.createdAt >= :start", { start });
    if (end) query.andWhere("o.createdAt < :end", { end });
    const [data, total] = await query.orderBy("o.createdAt", "DESC")
      .addOrderBy("o.id", "DESC").skip((page - 1) * limit).take(limit).getManyAndCount();
    return { data, page, limit, total, totalPages: Math.ceil(total / limit) };
  }

  async one(id: string, manager = this.db.manager) {
    const order = await manager.findOne(Order, {
      where: { id }, relations: { customer: true, address: true, items: true },
      order: { items: { position: "ASC" } }
    });
    if (!order) throw new NotFoundException("Pedido não encontrado");
    return order;
  }

  async edit(id: string, input: UpdateOrderDto) {
    if (!Object.values(input).some(value => value !== undefined))
      throw new BadRequestException("Envie ao menos uma alteração");
    return this.db.transaction(async manager => {
      const order = await manager.findOne(Order, {
        where: { id }, lock: { mode: "pessimistic_write" }
      });
      if (!order) throw new NotFoundException("Pedido não encontrado");
      const customer = input.customer ? await this.customer(manager, input.customer) : undefined;
      await manager.update(Order, id, {
        status: input.status ?? order.status,
        deliveryDate: input.deliveryDate ?? order.deliveryDate,
        ...(customer ? { customer } : {})
      });
      if (input.address) {
        await manager.update(OrderAddress, { order: { id } }, this.address(input.address));
      }
      if (input.items) {
        await manager.delete(OrderItem, { order: { id } });
        await this.insertItems(manager, id, input.items);
      }
      return this.one(id, manager);
    });
  }

  async remove(id: string) {
    const result = await this.db.getRepository(Order).createQueryBuilder().softDelete()
      .where('id = :id AND "deletedAt" IS NULL', { id }).execute();
    if (!result.affected) throw new NotFoundException("Pedido não encontrado");
  }
}