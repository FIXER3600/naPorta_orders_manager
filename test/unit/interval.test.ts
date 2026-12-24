import test from "node:test";
import assert from "node:assert/strict";
import { BadRequestException } from "@nestjs/common";
import { interval } from "../../src/orders/rules/interval";

test("testando se a busca abrange todo o período quando as datas são omitidas", () => {
  assert.deepEqual(interval(), { start: undefined, end: undefined });
});

test("testando se a data inicial começa à meia-noite UTC", () => {
  const { start, end } = interval("2027-05-10");
  assert.equal(start?.toISOString(), "2027-05-10T00:00:00.000Z");
  assert.equal(end, undefined);
});

test("testando se o intervalo termina em 1º de janeiro quando a data final é 31 de dezembro", () => {
  const { start, end } = interval(undefined, "2027-12-31");
  assert.equal(start, undefined);
  assert.equal(end?.toISOString(), "2028-01-01T00:00:00.000Z");
});

test("testando se a busca inclui o dia 29 de fevereiro inteiro", () => {
  const { end } = interval("2028-02-29", "2028-02-29");
  assert.equal(end?.toISOString(), "2028-03-01T00:00:00.000Z");
});

test("testando se a busca rejeita uma data inicial posterior à data final", () => {
  assert.throws(() => interval("2027-01-02", "2027-01-01"), BadRequestException);
});
