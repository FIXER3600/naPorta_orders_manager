import { BadRequestException } from "@nestjs/common";

export function interval(from?: string, to?: string) {
  if (from && to && from > to)
    throw new BadRequestException("A data inicial deve vir antes ou no mesmo dia da final");
  const midnight = (date: string) => new Date(date + "T00:00:00.000Z");
  const start = from ? midnight(from) : undefined;
  const end = to ? midnight(to) : undefined;
  if (end) end.setUTCDate(end.getUTCDate() + 1);
  return { start, end };
}
