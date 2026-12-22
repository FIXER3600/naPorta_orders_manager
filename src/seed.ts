import { randomUUID } from "node:crypto";
import { database } from "./db";
import { hashPassword } from "./password";
import { Operator } from "./entities/operator.entity";
import { Customer } from "./entities/customer.entity";
import { Order, Status } from "./entities/order.entity";
import { OrderAddress } from "./entities/order-address.entity";
import { OrderItem } from "./entities/order-item.entity";

export async function seed() {
  const password = process.env.DEMO_PASSWORD;
  if (!password || password.length < 12 || password.length > 128)
    throw new Error("DEMO_PASSWORD deve ter de 12 a 128 caracteres.");
  const db = await database().initialize();
  try {
    const passwordHash = await hashPassword(password);
    await db.transaction(async manager => {
      const email = "demo@example.com";
      await manager.createQueryBuilder().insert().into(Operator)
        .values({ id: randomUUID(), email, passwordHash }).orIgnore().execute();
      const createdBy = await manager.findOneByOrFail(Operator, { email });
      const day = 86_400_000;
      for (let i = 1; i <= 12; i++) {
        const id = "10000000-0000-4000-8000-" + String(i).padStart(12, "0");
        if (await manager.exists(Order, { where: { id }, withDeleted: true })) continue;
        const index = (i - 1) % 4 + 1;
        const document = String(index).padStart(11, "0");
        await manager.createQueryBuilder().insert().into(Customer)
          .values({ name: "Cliente fictício " + index, document }).orIgnore().execute();
        const customer = await manager.findOneByOrFail(Customer, { document });
        await manager.insert(Order, {
          id, createdBy, customer, status: Object.values(Status)[(i - 1) % 4],
          createdAt: new Date(Date.now() - (i - 1) * day),
          deliveryDate: new Date(Date.now() + i * day).toISOString().slice(0, 10)
        });
        const order = { id };
        await manager.insert(OrderAddress, {
          order, street: "Rua de Teste", number: String(i), neighborhood: "Centro",
          city: "São Paulo", state: "SP", zipCode: "01001000"
        });
        await manager.insert(OrderItem, [
          { order, position: 1, description: "Caixa " + i, priceCents: 1500 + i * 100 },
          { order, position: 2, description: "Envelope", priceCents: 500 }
        ]);
      }
    });
    console.log("Seed concluído. Operador: demo@example.com");
  } finally { await db.destroy(); }
}
if (require.main === module) seed().catch(() => {
  console.error("Falha no seed. Confira DEMO_PASSWORD e as migrations.");
  process.exitCode = 1;
});