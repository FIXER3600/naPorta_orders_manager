import "reflect-metadata";
import { DataSource } from "typeorm";
import { RelationalOrders1790000000000 } from "./initial";
import { Operator } from "./entities/operator.entity";
import { Customer } from "./entities/customer.entity";
import { Order } from "./entities/order.entity";
import { OrderAddress } from "./entities/order-address.entity";
import { OrderItem } from "./entities/order-item.entity";

export function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Preencha DATABASE_URL");
  return new DataSource({
    type: "postgres", url, uuidExtension: "pgcrypto", installExtensions: false,
    entities: [Operator, Customer, Order, OrderAddress, OrderItem],
    migrations: [RelationalOrders1790000000000], synchronize: false,
    logging: false, extra: { max: 10, connectionTimeoutMillis: 5000 }
  });
}