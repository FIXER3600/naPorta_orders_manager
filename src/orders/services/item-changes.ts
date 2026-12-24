import { BadRequestException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { EntityManager, IsNull } from "typeorm";
import { OrderItem } from "../entities/order-item.entity";
import { PatchItemsDto } from "../dto/update-order.dto";
import { diff, requireFields } from "../rules/changes";
import type { Audit } from "./audit";

export async function editItems(manager: EntityManager, orderId: string,
  input: PatchItemsDto, audit: Audit) {
  requireFields(input);
  const { add = [], update = [], remove = [] } = input;
  const ids = [...update.map(item => item.id), ...remove].map(id => id.toLowerCase());
  if (new Set(ids).size !== ids.length)
    throw new BadRequestException("Cada item só pode participar de uma operação");
  const order = { id: orderId };
  const active = await manager.findBy(OrderItem, { order, deletedAt: IsNull() });
  const byId = new Map(active.map(item => [item.id, item]));
  if (ids.some(id => !byId.has(id)))
    throw new BadRequestException("Item inválido ou inativo para este pedido");
  const count = active.length - remove.length + add.length;
  if (count < 1 || count > 100)
    throw new BadRequestException("O pedido deve ter de 1 a 100 itens ativos");

  let changed = false;
  const occupied = new Set(active.map(item => item.position));
  for (const { id, ...fields } of update) {
    requireFields(fields);
    const item = byId.get(id.toLowerCase())!;
    const delta = diff<OrderItem>(item, fields, ["description", "priceCents"]);
    if (!delta.changed) continue;
    await manager.update(OrderItem, { id: item.id, order, deletedAt: IsNull() }, delta.patch);
    await audit("ITEM", item.id, "UPDATE", delta.changes);
    changed = true;
  }
  for (const id of remove) {
    const item = byId.get(id.toLowerCase())!;
    await manager.softDelete(OrderItem, { id: item.id, order, deletedAt: IsNull() });
    occupied.delete(item.position);
    await audit("ITEM", item.id, "DELETE", { position: item.position });
    changed = true;
  }
  for (const item of add) {
    let position = 1;
    while (occupied.has(position)) position++;
    occupied.add(position);
    const id = randomUUID();
    await manager.insert(OrderItem, { ...item, id, position, order });
    await audit("ITEM", id, "CREATE", { position, priceCents: item.priceCents });
    changed = true;
  }
  return changed;
}
