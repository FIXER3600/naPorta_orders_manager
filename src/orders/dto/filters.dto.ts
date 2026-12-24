import { IsDateString, IsEnum, Matches, ValidateIf } from "class-validator";
import { Status } from "../entities/order.entity";
import { dateOnly, supplied } from "./fields";

export class FiltersDto {
  @ValidateIf(supplied) @Matches(/^[1-9]\d{0,9}$/) number?: string;
  @ValidateIf(supplied) @IsEnum(Status) status?: Status;
  @ValidateIf(supplied) @Matches(dateOnly) @IsDateString({ strict: true }) from?: string;
  @ValidateIf(supplied) @Matches(dateOnly) @IsDateString({ strict: true }) to?: string;
  @Matches(/^[1-9]\d{0,5}$/) page = "1";
  @Matches(/^(?:[1-9]\d?|100)$/) limit = "20";
}
