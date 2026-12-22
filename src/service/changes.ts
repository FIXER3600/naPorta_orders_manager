import { BadRequestException } from "@nestjs/common";

export function requireFields(input: object) {
  if (!Object.values(input).some(value => value !== undefined))
    throw new BadRequestException("Informe pelo menos um campo para editar");
}

export function diff<T extends object>(current: T, input: Partial<T>, keys: (keyof T)[]) {
  const patch: Partial<T> = {};
  const changes: Record<string, unknown> = {};
  for (const key of keys) {
    const next = input[key];
    if (next === undefined || next === current[key]) continue;
    patch[key] = next;
    const field = String(key);
    changes[field] = ["status", "deliveryDate", "priceCents"].includes(field)
      ? { before: current[key], after: next }
      : { changed: true };
  }
  return { patch, changes, changed: Object.keys(patch).length > 0 };
}
