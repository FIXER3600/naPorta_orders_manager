import type { MigrationInterface, QueryRunner } from "typeorm";

export class RelationalOrders1790000000000 implements MigrationInterface {
  async up(q: QueryRunner) {
    await q.query(`CREATE TABLE operators (
      id uuid PRIMARY KEY, email varchar NOT NULL UNIQUE, "passwordHash" varchar NOT NULL
    )`);
    await q.query(`CREATE TABLE customers (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name varchar(120) NOT NULL, document varchar(14) NOT NULL UNIQUE,
      CHECK (document ~ '^([0-9]{11}|[0-9]{14})$')
    )`);
    await q.query(`CREATE TABLE orders (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      number integer GENERATED ALWAYS AS IDENTITY UNIQUE,
      customer_id uuid NOT NULL REFERENCES customers(id),
      created_by_id uuid NOT NULL REFERENCES operators(id),
      "deliveryDate" date NOT NULL,
      status varchar NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','IN_TRANSIT','DELIVERED','CANCELED')),
      "createdAt" timestamptz NOT NULL DEFAULT now(),
      "updatedAt" timestamptz NOT NULL DEFAULT now(),
      "deletedAt" timestamptz
    )`);
    await q.query(`CREATE TABLE order_addresses (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      order_id uuid NOT NULL UNIQUE REFERENCES orders(id),
      street varchar(160) NOT NULL, number varchar(20) NOT NULL,
      complement varchar(100), neighborhood varchar(100) NOT NULL,
      city varchar(100) NOT NULL, state varchar(2) NOT NULL, "zipCode" varchar(8) NOT NULL
    )`);
    await q.query(`CREATE TABLE order_items (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      order_id uuid NOT NULL REFERENCES orders(id),
      position integer NOT NULL CHECK (position BETWEEN 1 AND 100),
      description varchar(160) NOT NULL,
      price_cents integer NOT NULL CHECK (price_cents BETWEEN 1 AND 100000000),
      UNIQUE (order_id, position)
    )`);
    await q.query("CREATE INDEX orders_customer ON orders (customer_id)");
    await q.query("CREATE INDEX orders_operator ON orders (created_by_id)");
    await q.query(`CREATE INDEX orders_date ON orders ("createdAt" DESC, id DESC)
      WHERE "deletedAt" IS NULL`);
    await q.query(`CREATE INDEX orders_status_date ON orders (status, "createdAt" DESC, id DESC)
      WHERE "deletedAt" IS NULL`);
  }

  async down(q: QueryRunner) {
    await q.query("DROP TABLE order_items, order_addresses, orders, customers, operators");
  }
}
