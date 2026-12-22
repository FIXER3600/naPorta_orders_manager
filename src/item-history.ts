import type { MigrationInterface, QueryRunner } from "typeorm";

export class ItemHistory1790000001000 implements MigrationInterface {
  async up(q: QueryRunner) {
    await q.query(`ALTER TABLE order_items
      ADD COLUMN "createdAt" timestamptz NOT NULL DEFAULT now(),
      ADD COLUMN "updatedAt" timestamptz NOT NULL DEFAULT now(),
      ADD COLUMN "deletedAt" timestamptz`);
    await q.query(`ALTER TABLE order_items
      DROP CONSTRAINT order_items_order_id_position_key`);
    await q.query(`CREATE UNIQUE INDEX active_order_item_position
      ON order_items (order_id, position) WHERE "deletedAt" IS NULL`);
    await q.query(`CREATE TABLE order_audit_logs (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      order_id uuid NOT NULL REFERENCES orders(id),
      operator_id uuid NOT NULL REFERENCES operators(id),
      entity_id uuid NOT NULL,
      entity_type varchar NOT NULL CHECK (entity_type IN ('ORDER','ADDRESS','ITEM')),
      action varchar NOT NULL CHECK (action IN ('CREATE','UPDATE','DELETE')),
      changes jsonb NOT NULL,
      "createdAt" timestamptz NOT NULL DEFAULT clock_timestamp()
    )`);
    await q.query(`CREATE INDEX audit_by_order
      ON order_audit_logs (order_id, "createdAt" DESC)`);
  }

  async down() {
    throw new Error("Reversão manual necessária para preservar o histórico e as posições reutilizadas.");
  }
}
