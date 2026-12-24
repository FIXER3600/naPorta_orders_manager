import test from "node:test";
import assert from "node:assert/strict";
import { BadRequestException } from "@nestjs/common";
import { diff, requireFields } from "../../src/orders/rules/changes";

test("testando se a edição do preço preserva a descrição quando ela é omitida", () => {
  const item = { priceCents: 400, description: "Livro" };
  const result = diff(item, { priceCents: 500 }, ["priceCents", "description"]);
  assert.deepEqual(result.patch, { priceCents: 500 });
});

test("testando se a comparação ignora um preço que não mudou", () => {
  const item = { priceCents: 400 };
  assert.equal(diff(item, { priceCents: 400 }, ["priceCents"]).changed, false);
});

test("testando se o histórico guarda o preço anterior e o novo", () => {
  const result = diff({ priceCents: 400 }, { priceCents: 500 }, ["priceCents"]);
  assert.deepEqual(result.changes.priceCents, { before: 400, after: 500 });
});

test("testando se a comparação ignora propriedades fora da lista permitida", () => {
  const item = { id: "original", priceCents: 400 };
  const result = diff(item, { id: "outro" }, ["priceCents"]);
  assert.deepEqual(result.patch, {});
});

test("testando se enviar null remove o complemento do endereço", () => {
  const address: { complement: string | null } = { complement: "Bloco A" };
  const result = diff(address, { complement: null }, ["complement"]);
  assert.deepEqual(result.patch, { complement: null });
});

test("testando se o histórico omite o texto do endereço", () => {
  const result = diff({ street: "Rua A" }, { street: "Rua B" }, ["street"]);
  assert.deepEqual(result.changes, { street: { changed: true } });
});

test("testando se uma edição vazia é recusada", () => {
  assert.throws(() => requireFields({}), BadRequestException);
});

test("testando se um campo com valor undefined é tratado como omitido", () => {
  assert.throws(() => requireFields({ status: undefined }), BadRequestException);
});
