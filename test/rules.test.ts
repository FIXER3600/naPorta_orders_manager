import test from "node:test";
import assert from "node:assert/strict";
import { diff } from "../src/service/changes";
import { interval } from "../src/service/orders.service";

test("dia final inclui o dia inteiro, até a meia-noite seguinte", () => {
  const { start, end } = interval("2028-02-29", "2028-02-29");
  assert.equal(start?.toISOString(), "2028-02-29T00:00:00.000Z");
  assert.equal(end?.toISOString(), "2028-03-01T00:00:00.000Z");
});
test("rejeita intervalo invertido", () => {
  assert.throws(() => interval("2027-01-02", "2027-01-01"));
});
test("datas podem ser usadas de forma independente", () => {
  assert.equal(interval("2027-01-01").end, undefined);
  assert.equal(interval(undefined, "2027-01-01").start, undefined);
});

test("ignora valores iguais, distingue omissão de null e não registra texto livre", () => {
  const before = { priceCents: 400, description: "Livro", complement: "Bloco A" as string | null };
  const delta = diff<typeof before>(before, { priceCents: 400, complement: null },
    ["description", "priceCents", "complement"]);
  assert.deepEqual(delta.patch, { complement: null });
  assert.deepEqual(delta.changes, { complement: { changed: true } });
  assert.equal(diff(before, { priceCents: 400 }, ["priceCents"]).changed, false);
});
