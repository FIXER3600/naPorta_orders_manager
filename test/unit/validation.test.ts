import "reflect-metadata";
import test from "node:test";
import assert from "node:assert/strict";
import { plainToInstance } from "class-transformer";
import { validateSync } from "class-validator";
import { LoginDto } from "../../src/auth/login.dto";
import { ItemDto } from "../../src/orders/dto/create-order.dto";
import { FiltersDto } from "../../src/orders/dto/filters.dto";
import { UpdateOrderDto } from "../../src/orders/dto/update-order.dto";

function valid(dto: object) {
  return validateSync(dto, { whitelist: true, forbidNonWhitelisted: true }).length === 0;
}

test("testando se o login recusa senhas com menos de 12 caracteres", () => {
  const input = { email: "demo@example.com", password: "12345678" };
  assert.equal(valid(plainToInstance(LoginDto, input)), false);
});

test("testando se um centavo é um preço válido", () => {
  const item = plainToInstance(ItemDto, { description: "Livro", priceCents: 1 });
  assert.equal(valid(item), true);
});

test("testando se o preço não aceita frações de centavo", () => {
  const item = plainToInstance(ItemDto, { description: "Livro", priceCents: 1.5 });
  assert.equal(valid(item), false);
});

test("testando se a primeira página traz até 20 pedidos por padrão", () => {
  const filters = new FiltersDto();
  assert.equal(filters.page, "1");
  assert.equal(filters.limit, "20");
});

test("testando se a busca recusa mais de 100 pedidos por página", () => {
  assert.equal(valid(plainToInstance(FiltersDto, { limit: "101" })), false);
});

test("testando se a busca recusa datas inexistentes", () => {
  assert.equal(valid(plainToInstance(FiltersDto, { from: "2027-02-29" })), false);
});

test("testando se o número do pedido é imutável", () => {
  assert.equal(valid(plainToInstance(UpdateOrderDto, { number: 123 })), false);
});

test("testando se o número do imóvel aceita letras", () => {
  const input = plainToInstance(UpdateOrderDto, { address: { number: "10A" } });
  assert.equal(valid(input), true);
});

test("testando se a edição de itens recusa uma lista sem operações", () => {
  assert.equal(valid(plainToInstance(UpdateOrderDto, { items: [] })), false);
});
