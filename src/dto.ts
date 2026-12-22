import { Status } from './entities/order.entity';
import { Type } from "class-transformer";
import {
  IsUUID, IsArray, ArrayMinSize, ArrayMaxSize, IsDateString, IsEnum, IsInt, IsObject,
  IsString, Length, Matches, Max, Min, ValidateIf, ValidateNested
} from "class-validator";

const supplied = (_object: unknown, value: unknown) => value !== undefined;
const dateOnly = /^\d{4}-\d{2}-\d{2}$/;

export class CustomerDto {
  @IsString() @Length(2, 120) @Matches(/\S/) name!: string;
  @Matches(/^(?:\d{11}|\d{14})$/) document!: string;
}
export class AddressDto {
  @IsString() @Length(2, 160) @Matches(/\S/) street!: string;
  @IsString() @Length(1, 20) @Matches(/\S/) number!: string;
  @ValidateIf(supplied) @IsString() @Length(1, 100) @Matches(/\S/) complement?: string;
  @IsString() @Length(2, 100) @Matches(/\S/) neighborhood!: string;
  @IsString() @Length(2, 100) @Matches(/\S/) city!: string;
  @Matches(/^[A-Z]{2}$/) state!: string;
  @Matches(/^\d{8}$/) zipCode!: string;
}
export class ItemDto {
  @IsString() @Length(2, 160) @Matches(/\S/) description!: string;
  @IsInt() @Min(1) @Max(100000000) priceCents!: number;
}

export class CreateOrderDto {
  @Matches(dateOnly) @IsDateString({ strict: true }) deliveryDate!: string;
  @IsObject() @ValidateNested() @Type(() => CustomerDto) customer!: CustomerDto;
  @IsObject() @ValidateNested() @Type(() => AddressDto) address!: AddressDto;
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(100)
  @IsObject({ each: true }) @ValidateNested({ each: true }) @Type(() => ItemDto) items!: ItemDto[];
}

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

export class FiltersDto {
  @ValidateIf(supplied) @Matches(/^[1-9]\d{0,9}$/) number?: string;
  @ValidateIf(supplied) @IsEnum(Status) status?: Status;
  @ValidateIf(supplied) @Matches(dateOnly) @IsDateString({ strict: true }) from?: string;
  @ValidateIf(supplied) @Matches(dateOnly) @IsDateString({ strict: true }) to?: string;
  @Matches(/^[1-9]\d{0,5}$/) page = "1";
  @Matches(/^(?:[1-9]\d?|100)$/) limit = "20";
}
