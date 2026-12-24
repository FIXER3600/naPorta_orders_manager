import { Type } from "class-transformer";
import {
  ArrayMaxSize, ArrayMinSize, IsArray, IsDateString, IsInt, IsObject, IsString,
  Length, Matches, Max, Min, ValidateIf, ValidateNested
} from "class-validator";
import { dateOnly, supplied } from "./fields";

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
