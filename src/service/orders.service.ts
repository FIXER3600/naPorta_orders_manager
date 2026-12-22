import { diff, requireFields } from "./changes";
import { auditFor } from "./audit";
import { editItems } from "./item-changes";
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
      const audit = auditFor(manager, id, operatorId);
      await audit("ORDER", id, "CREATE", {
        customerId: customer.id, itemCount: input.items.length
      });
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

  async edit(id: string, input: UpdateOrderDto, operatorId: string) {
    requireFields(input);
    return this.db.transaction(async manager => {
      const order = await manager.findOne(Order, {
        where: { id }, lock: { mode: "pessimistic_write" }
      });
      if (!order) throw new NotFoundException("Pedido não encontrado");

      const audit = auditFor(manager, id, operatorId);
      const delta = diff<Order>(order, {
        status: input.status, deliveryDate: input.deliveryDate
      }, ["status", "deliveryDate"]);

      if (input.customer) {
        const current = await manager.findOneOrFail(Customer, {
          where: { orders: { id } }
        });
        if (current.document !== input.customer.document || current.name !== input.customer.name.trim()) {
          const next = await this.customer(manager, input.customer);
          delta.patch.customer = next;
          delta.changes.customerId = { before: current.id, after: next.id };
          delta.changed = true;
        }
      }

      let relatedChange = false;
      if (input.address) {
        requireFields(input.address);
        const address = await manager.findOneByOrFail(OrderAddress, { order: { id } });
        const addressDiff = diff<OrderAddress>(address, input.address, [
          "street", "number", "neighborhood", "complement", "city", "state", "zipCode"
        ]);
        if (addressDiff.changed) {
          await manager.update(OrderAddress, address.id, addressDiff.patch);
          await audit("ADDRESS", address.id, "UPDATE", addressDiff.changes);
          relatedChange = true;
        }
      }

      if (input.items) {
        const itemsChanged = await editItems(manager, id, input.items, audit);
        relatedChange = relatedChange || itemsChanged;
      }
      if (delta.changed) {
        await manager.update(Order, id, delta.patch);
        await audit("ORDER", id, "UPDATE", delta.changes);
      } else if (relatedChange) {
        await manager.update(Order, id, { updatedAt: () => "CURRENT_TIMESTAMP" });
      }
      return this.one(id, manager);
    });
  }

  async remove(id: string, operatorId: string) {
    await this.db.transaction(async manager => {
      const result = await manager.createQueryBuilder().softDelete().from(Order)
        .where('id = :id AND "deletedAt" IS NULL', { id }).execute();
      if (!result.affected) throw new NotFoundException("Pedido não encontrado");
      const audit = auditFor(manager, id, operatorId);
      await audit("ORDER", id, "DELETE", { deleted: true });
    });
  }
}
