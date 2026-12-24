import "reflect-metadata";
import { DataSource } from "typeorm";
import { OrderAuditLog } from "../orders/entities/order-audit.entity";
import { UserAccounts1790000002000 } from "./migrations/1790000002000-user-accounts";
import { ItemHistory1790000001000 } from "./migrations/1790000001000-item-history";
import { RelationalOrders1790000000000 } from "./migrations/1790000000000-initial";
import { Operator } from "../auth/operator.entity";
import { Customer } from "../orders/entities/customer.entity";
import { Order } from "../orders/entities/order.entity";
import { OrderAddress } from "../orders/entities/order-address.entity";
import { OrderItem } from "../orders/entities/order-item.entity";

export function database(url = process.env.DATABASE_URL) {
  if (!url) throw new Error("Preencha DATABASE_URL");
  return new DataSource({
    type: "postgres", url: url.replace(/([?&]sslmode=)require(?=&|$)/, "$1verify-full"),
    uuidExtension: "pgcrypto", installExtensions: false,
    entities: [Operator, Customer, Order, OrderAddress, OrderItem, OrderAuditLog],
    migrations: [RelationalOrders1790000000000, ItemHistory1790000001000, UserAccounts1790000002000],
    synchronize: false,
    logging: false, extra: { max: 5, connectionTimeoutMillis: 15000 }
  });
}
