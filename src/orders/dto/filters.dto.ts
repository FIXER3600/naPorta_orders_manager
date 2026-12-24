import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsEnum, Matches, ValidateIf } from "class-validator";
import { Status } from "../entities/order.entity";
import { dateOnly, supplied } from "./fields";

export class FiltersDto {
  @ApiPropertyOptional({ description: "Número do pedido" })
  @ValidateIf(supplied) @Matches(/^[1-9]\d{0,9}$/) number?: string;
  @ApiPropertyOptional({ enum: Status })
  @ValidateIf(supplied) @IsEnum(Status) status?: Status;
  @ApiPropertyOptional({ format: "date", description: "Criação a partir deste dia (UTC)" })
  @ValidateIf(supplied) @Matches(dateOnly) @IsDateString({ strict: true }) from?: string;
  @ApiPropertyOptional({ format: "date", description: "Criação até este dia, inclusive (UTC)" })
  @ValidateIf(supplied) @Matches(dateOnly) @IsDateString({ strict: true }) to?: string;
  @ApiPropertyOptional({ type: "integer", default: 1, minimum: 1, maximum: 999999 })
  @Matches(/^[1-9]\d{0,5}$/) page = "1";
  @ApiPropertyOptional({ type: "integer", default: 20, minimum: 1, maximum: 100 })
  @Matches(/^(?:[1-9]\d?|100)$/) limit = "20";
}
