import { EntityManager } from "typeorm";
import { OrderAuditLog, type EventType, type Action } from "../entities/order-audit.entity";

export function auditFor(manager: EntityManager, orderId: string, operatorId: string) {
  return async (entityType: EventType, entityId: string, action: Action,
    changes: Record<string, unknown>) => {
    const event = manager.create(OrderAuditLog, {
      orderId, operatorId, entityId, entityType, action, changes
    });
    await manager.save(event);
  };
}

export type Audit = ReturnType<typeof auditFor>;
