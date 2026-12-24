import "reflect-metadata";
import test from "node:test";
import assert from "node:assert/strict";
import { randomInt, randomUUID } from "node:crypto";
import { DataSource } from "typeorm";
import { createApp } from "../../src/app";
import { Customer } from "../../src/orders/entities/customer.entity";
import { Order, Status } from "../../src/orders/entities/order.entity";
import { OrderAddress } from "../../src/orders/entities/order-address.entity";
import { OrderItem } from "../../src/orders/entities/order-item.entity";
import { OrderAuditLog } from "../../src/orders/entities/order-audit.entity";
import { database } from "../../src/database/data-source";
import { OrdersService } from "../../src/orders/services/orders.service";
import { seed } from "../../src/database/seed";

test("testando se a API gerencia pedidos via HTTP com PostgreSQL real", async t => {
  const url = new URL(process.env.DATABASE_URL ?? "");
  assert.equal(url.pathname, "/orders_test", "Use o banco dedicado orders_test");
  assert.ok(["127.0.0.1", "localhost"].includes(url.hostname));
  const setup = await database().initialize();
  try { await setup.runMigrations(); } finally { await setup.destroy(); }
  await seed();
  const counts = async () => {
    const source = await database().initialize();
    try {
      return await Promise.all([Customer, Order, OrderAddress, OrderItem].map(
        entity => source.getRepository(entity).count({ withDeleted: true })
      ));
    } finally { await source.destroy(); }
  };
  const before = await counts();
  await seed();
  assert.deepEqual(await counts(), before);
  const app = await createApp();
  t.after(async () => { await app.close(); });
  await app.listen(0, "127.0.0.1");
  const base = await app.getUrl();
  const repo = app.get(DataSource).getRepository(Order);
  const send = (path: string, method = "GET", body?: unknown, token?: string) =>
    fetch(base + path, { method, headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {})
    }, body: body === undefined ? undefined : JSON.stringify(body) });
  await t.test("testando se o Swagger documenta o cadastro, o login e as rotas protegidas de pedidos", async () => {
    const page = await send("/docs");
    assert.equal(page.status, 200);
    assert.match(await page.text(), /swagger-ui-bundle.js/);
    const response = await send("/docs-json");
    assert.equal(response.status, 200);
    const spec = await response.json();
    assert.equal(spec.components.securitySchemes.bearer.scheme, "bearer");
    assert.equal(spec.paths["/auth/login"].post.security, undefined);
    assert.equal(spec.paths["/auth/register"].post.security, undefined);
    assert.deepEqual(spec.components.schemas.RegisterDto.required.sort(), ["email", "name", "password"]);
    assert.deepEqual(Object.keys(spec.paths["/orders"]).sort(), ["get", "post"]);
    assert.deepEqual(Object.keys(spec.paths["/orders/{id}"]).sort(), ["delete", "get", "patch"]);
    for (const path of ["/orders", "/orders/{id}"]) {
      for (const operation of Object.values<{ security: unknown }>(spec.paths[path])) {
        assert.deepEqual(operation.security, [{ bearer: [] }]);
      }
    }
    assert.equal(spec.components.schemas.LoginDto.properties.password.format, "password");
    assert.equal(spec.components.schemas.CreateOrderDto.properties.items.type, "array");
    assert.equal(spec.paths["/orders"].get.parameters.length, 6);
  });

  const newAccount = { name: "  Ana Silva  ", email: randomUUID() + "@example.com", password: randomUUID() };
  await t.test("testando se o cadastro exige apenas nome, e-mail e senha válidos", async () => {
    for (const invalid of [
      { name: undefined }, { name: "   " }, { name: " B " }, { name: "a".repeat(121) },
      { email: undefined }, { email: "invalido" }, { password: undefined }, { password: "curta" },
      { password: " ".repeat(12) }, { password: "a".repeat(129) }, { id: randomUUID() }
    ]) {
      const response = await send("/auth/register", "POST", { ...newAccount, ...invalid });
      assert.equal(response.status, 400);
    }
  });

  await t.test("testando se cadastros simultâneos com o mesmo e-mail criam uma única conta", async () => {
    const responses = await Promise.all([newAccount.email, " " + newAccount.email.toUpperCase() + " "].map(
      email => send("/auth/register", "POST", { ...newAccount, email })
    ));
    assert.deepEqual(responses.map(r => r.status).sort(), [201, 409]);
    const user = await responses.find(r => r.status === 201)!.json();
    assert.deepEqual(user, { id: user.id, name: "Ana Silva", email: newAccount.email });
    assert.match(user.id, /^[a-f0-9-]{36}$/);
  });

  const credentials = { email: "demo@example.com", password: process.env.DEMO_PASSWORD };
  const wrong = await send("/auth/login", "POST", { ...credentials, password: "senha-errada-12345" });
  assert.equal(wrong.status, 401);
  const login = await send("/auth/login", "POST", credentials);
  assert.equal(login.status, 200);
  const { accessToken } = await login.json() as { accessToken: string };
  const api = (path: string, method = "GET", body?: unknown) => send(path, method, body, accessToken);
  for (const method of ["GET", "POST", "PATCH", "DELETE"]) {
    const path = ["PATCH", "DELETE"].includes(method) ? "/orders/" + randomUUID() : "/orders";
    assert.equal((await send(path, method)).status, 401);
  }
  assert.equal((await send("/orders", "GET", undefined, "invalido")).status, 401);
  const list = async (query: string) => {
    const res = await api("/orders?" + query);
    assert.equal(res.status, 200);
    return await res.json() as { data: Order[]; total: number };
  };
  assert.equal((await list("limit=2")).data.length, 2);
  const address = {
    street: "Rua Um", number: "10A", city: "Santos", neighborhood: "Centro",
    state: "SP", zipCode: "11000000", complement: "Apto 4"
  };
  const document = "00" + String(randomInt(100000000, 1000000000));
  const order = {
    deliveryDate: "2030-07-19", customer: { name: "Ana Teste", document }, address,
    items: [
      { description: "Livro", priceCents: 2550 },
      { description: "Caderno", priceCents: 900 }
    ]
  };
  for (const invalid of [{ items: [] }, { items: [{ description: "Livro", priceCents: -1 }] },
    { deliveryDate: "2030-02-30" }, { number: 10 }, { createdAt: new Date() },
    { address: { ...address, neighborhood: "" } }, { createdBy: randomUUID() }]) {
    assert.equal((await api("/orders", "POST", { ...order, ...invalid })).status, 400);
  }
  const create = async () => {
    const response = await api("/orders", "POST", order);
    assert.equal(response.status, 201);
    return await response.json() as Order;
  };
  const [a, b] = await Promise.all([create(), create()]);
  assert.equal(a.customer.id, b.customer.id);
  assert.notEqual(a.address.id, b.address.id);
  assert.notEqual(a.number, b.number);
  assert.ok(Number.isInteger(a.number));
  assert.equal(a.status, "PENDING");
  assert.deepEqual(a.items.map(item => item.description), ["Livro", "Caderno"]);
  const path = "/orders/" + a.id;
  await t.test("testando se o novo usuário entra e acessa somente seus próprios pedidos e clientes", async () => {
    const res = await send("/auth/login", "POST", {
      email: newAccount.email.toUpperCase(), password: newAccount.password
    });
    assert.equal(res.status, 200);
    const token = (await res.json()).accessToken;
    const own = (url: string, method = "GET", body?: unknown) => send(url, method, body, token);
    const initial = await own("/orders");
    assert.equal(initial.status, 200);
    assert.equal((await initial.json()).total, 0);
    assert.equal((await own(path)).status, 404);
    assert.equal((await own(path, "PATCH", { status: "DELIVERED" })).status, 404);
    assert.equal((await own(path, "DELETE")).status, 404);
    const created = await own("/orders", "POST", {
      ...order, customer: { document, name: "Outro cliente" }
    });
    assert.equal(created.status, 201);
    const other = await created.json();
    assert.notEqual(other.customer.id, a.customer.id);
    assert.equal(other.customer.operatorId, undefined);
    const otherPath = "/orders/" + other.id;
    assert.equal((await api(otherPath)).status, 404);
    assert.equal((await list("number=" + other.number)).total, 0);
    assert.equal((await own(otherPath, "PATCH", { status: "IN_TRANSIT" })).status, 200);
    assert.equal((await own(otherPath, "DELETE")).status, 204);
  });

  const read = async (id: string) => {
    const res = await api("/orders/" + id);
    assert.equal(res.status, 200);
    return await res.json() as Order;
  };
  assert.equal((await api(path, "PATCH", {})).status, 400);
  assert.equal((await api(path, "PATCH", { customer: null })).status, 400);
  assert.equal((await api(path, "PATCH", { number: 3 })).status, 400);
  const conflict = { customer: { document, name: "Outro Nome" }, status: "DELIVERED" };
  assert.equal((await api(path, "PATCH", conflict)).status, 409);
  assert.equal((await read(a.id)).status, "PENDING");

  const [book, notebook] = a.items;
  const logs = () => app.get(DataSource).getRepository(OrderAuditLog)
    .findBy({ orderId: a.id });
  const patch = (input: unknown) => api(path, "PATCH", input);
  const previous = await read(a.id);
  for (const invalid of [
    { address: {} }, { address: { city: null } }, { items: {} }, { items: [] },
    { items: { add: [] } }, { items: { add: [order.items] } },
    { items: { update: [{ id: book.id }] } },
    { items: { update: [{ id: b.items[0].id, priceCents: 100 }] } },
    { items: { remove: [b.items[0].id] } },
    { items: { remove: [book.id, notebook.id] } },
    { items: { remove: [book.id, book.id] } },
    { items: { update: [{ id: book.id, priceCents: 100 }], remove: [book.id] } },
    { items: { add: Array(99).fill(order.items[0]) } }
  ]) assert.equal((await patch(invalid)).status, 400);
  assert.equal((await patch({
    status: "PENDING", customer: order.customer, address: { number: "10A" },
    items: { update: [{ id: book.id, priceCents: book.priceCents }] }
  })).status, 200);
  assert.deepEqual(await read(a.id), previous);
  assert.equal((await logs()).length, 1);

  const price = { items: { update: [{ id: book.id, priceCents: 2800 }] } };
  assert.equal((await patch(price)).status, 200);
  const changed = await read(a.id);
  assert.equal(changed.items[0].id, book.id);
  assert.equal(changed.items[0].priceCents, 2800);
  assert.equal(changed.items[0].description, book.description);
  assert.deepEqual(changed.items[1], notebook);
  const event = (await logs()).find(row => row.entityId === book.id)!;
  assert.deepEqual(event.changes, { priceCents: { before: 2550, after: 2800 } });
  assert.equal(event.action, "UPDATE");
  assert.equal((await patch(price)).status, 200);
  assert.deepEqual(await read(a.id), changed);
  assert.equal((await logs()).length, 2);

  assert.equal((await patch({
    status: "IN_TRANSIT", address: { number: "50B" },
    items: { remove: [notebook.id], add: [{ description: "Caneta", priceCents: 350 }] }
  })).status, 200);
  const edited = await read(a.id);
  assert.equal(edited.items.length, 2);
  assert.equal(edited.items[1].description, "Caneta");
  assert.equal(edited.items[1].position, notebook.position);
  assert.notEqual(edited.items[1].id, notebook.id);
  assert.equal(edited.address.number, "50B");
  assert.equal(edited.address.complement, "Apto 4");
  assert.equal((await patch({ address: { complement: null } })).status, 200);
  assert.equal((await read(a.id)).address.complement, null);
  assert.equal((await read(b.id)).address.number, "10A");
  assert.equal((await read(b.id)).items.length, 2);
  assert.equal((await patch({ items: { remove: [notebook.id] } })).status, 400);
  assert.equal((await patch({
    items: { update: [{ id: notebook.id, priceCents: 1 }] }
  })).status, 400);
  const archived = await app.get(DataSource).getRepository(OrderItem).findOneOrFail({
    where: { id: notebook.id }, withDeleted: true
  });
  assert.ok(archived.deletedAt instanceof Date);
  const history = await logs();
  assert.equal(history.length, 7);
  assert.ok(!JSON.stringify(history).includes(document));
  assert.ok(!JSON.stringify(history).includes("Apto 4"));

  // A falha no preço deve desfazer o endereço, a remoção e a auditoria.
  const service = app.get(OrdersService);
  const beforeError = await read(a.id);
  await assert.rejects(service.edit(a.id, {
    status: Status.DELIVERED, address: { city: "Outra cidade" },
    items: { remove: [book.id], add: [{ description: "Inválido", priceCents: -1 }] }
  }, event.operatorId), { code: "23514" });
  assert.deepEqual(await read(a.id), beforeError);
  assert.equal((await logs()).length, history.length);

  // O acesso é rejeitado antes de qualquer alteração ou registro de auditoria.
  await assert.rejects(service.edit(a.id, {
    items: { update: [{ id: book.id, priceCents: 99 }] }
  }, randomUUID()), { status: 404 });
  assert.deepEqual(await read(a.id), beforeError);
  assert.equal((await logs()).length, history.length);

  await t.test("testando se duas edições simultâneas preservam campos diferentes do mesmo item", async () => {
    const itemId = b.items[0].id;
    const edit = (fields: Partial<Pick<OrderItem, "priceCents" | "description">>) =>
      api("/orders/" + b.id, "PATCH", { items: { update: [{ id: itemId, ...fields }] } });

    const responses = await Promise.all([
      edit({ priceCents: 3290 }), edit({ description: "Livro revisado" })
    ]);
    assert.deepEqual(responses.map(res => res.status), [200, 200]);
    const final = await read(b.id);
    assert.equal(final.items[0].id, itemId);
    assert.equal(final.items[0].priceCents, 3290);
    assert.equal(final.items[0].description, "Livro revisado");
    assert.deepEqual(final.items[1], b.items[1]);

    const events = await app.get(DataSource).getRepository(OrderAuditLog)
      .findBy({ orderId: b.id, entityId: itemId, action: "UPDATE" });
    assert.equal(events.length, 2);
    assert.ok(events.every(row => row.operatorId === event.operatorId));
    assert.deepEqual(events.flatMap(row => Object.keys(row.changes)).sort(),
      ["description", "priceCents"]);
  });

  const day = String(a.createdAt).slice(0, 10);
  const query = "number=" + a.number + "&from=" + day + "&to=" + day;
  const page = await list(query + "&status=IN_TRANSIT");
  assert.equal(page.total, 1);
  assert.equal(page.data[0].customer.name, "Ana Teste");
  assert.ok(!("items" in page.data[0]));
  assert.equal((await list(query + "&status=PENDING")).total, 0);
  for (const bad of ["number=ABC", "number=2147483648", "status=INVALID",
    "limit=101", "from=2030-01-02&to=2030-01-01"])
    assert.equal((await api("/orders?" + bad)).status, 400);

  assert.equal((await api(path, "DELETE")).status, 204);
  assert.equal((await api(path)).status, 404);
  assert.equal((await api(path, "DELETE")).status, 404);
  assert.equal((await api(path, "PATCH", { status: "DELIVERED" })).status, 404);
  assert.equal((await list(query)).total, 0);
  const removed = await repo.findOneOrFail({
    where: { id: a.id }, withDeleted: true, relations: { items: true, address: true, createdBy: true }
  });
  assert.ok(removed.deletedAt instanceof Date);
  assert.equal(removed.items.length, 3);
  assert.ok((await logs()).some(row => row.action === "DELETE" && row.entityType === "ORDER"));
  assert.equal(removed.address.number, "50B");
  assert.equal(removed.createdBy.email, credentials.email);
  assert.equal((await read(b.id)).customer.id, a.customer.id);
  assert.equal((await api("/orders/" + b.id, "DELETE")).status, 204);
});
