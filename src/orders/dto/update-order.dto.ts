import { Type } from "class-transformer";
import {
  ArrayMaxSize, ArrayMinSize, IsArray, IsDateString, IsEnum, IsInt, IsObject, IsString,
  IsUUID, Length, Matches, Max, Min, ValidateIf, ValidateNested
} from "class-validator";
import { Status } from "../entities/order.entity";
import { CustomerDto, ItemDto } from "./create-order.dto";
import { dateOnly, supplied } from "./fields";

export class PatchAddressDto {
  @ValidateIf(supplied) @IsString() @Length(2, 160) @Matches(/\S/) street?: string;
  @ValidateIf(supplied) @IsString() @Length(1, 20) @Matches(/\S/) number?: string;
  @ValidateIf((_obj, value) => value != null)
  @IsString() @Length(1, 100) @Matches(/\S/) complement?: string | null;
  @ValidateIf(supplied) @IsString() @Length(2, 100) @Matches(/\S/) neighborhood?: string;
  @ValidateIf(supplied) @IsString() @Length(2, 100) @Matches(/\S/) city?: string;
  @ValidateIf(supplied) @Matches(/^[A-Z]{2}$/) state?: string;
  @ValidateIf(supplied) @Matches(/^\d{8}$/) zipCode?: string;
}

export class EditItemDto {
  @IsUUID() id!: string;
  @ValidateIf(supplied) @IsString() @Length(2, 160) @Matches(/\S/) description?: string;
  @ValidateIf(supplied) @IsInt() @Min(1) @Max(100000000) priceCents?: number;
}

export class PatchItemsDto {
  @ValidateIf(supplied) @IsArray() @ArrayMinSize(1) @ArrayMaxSize(100)
  @IsObject({ each: true }) @ValidateNested({ each: true }) @Type(() => ItemDto)
  add?: ItemDto[];

  @ValidateIf(supplied) @IsArray() @ArrayMinSize(1) @ArrayMaxSize(100)
  @IsObject({ each: true }) @ValidateNested({ each: true }) @Type(() => EditItemDto)
  update?: EditItemDto[];

  @ValidateIf(supplied) @IsArray() @ArrayMinSize(1) @ArrayMaxSize(100)
  @IsUUID("all", { each: true }) remove?: string[];
}

export class UpdateOrderDto {
  @ValidateIf(supplied) @IsEnum(Status) status?: Status;
  @ValidateIf(supplied) @Matches(dateOnly) @IsDateString({ strict: true }) deliveryDate?: string;
  @ValidateIf(supplied) @IsObject() @ValidateNested() @Type(() => CustomerDto) customer?: CustomerDto;
  @ValidateIf(supplied) @IsObject() @ValidateNested() @Type(() => PatchAddressDto) address?: PatchAddressDto;
  @ValidateIf(supplied) @IsObject() @ValidateNested() @Type(() => PatchItemsDto) items?: PatchItemsDto;
}
