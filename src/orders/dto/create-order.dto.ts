import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  ArrayMaxSize, ArrayMinSize, IsArray, IsDateString, IsInt, IsObject, IsString,
  Length, Matches, Max, Min, ValidateIf, ValidateNested
} from "class-validator";
import { dateOnly, supplied } from "./fields";

export class CustomerDto {
  @ApiProperty({ example: "Ana Teste" })
  @IsString() @Length(2, 120) @Matches(/\S/) name!: string;
  @ApiProperty({ example: "12345678901", description: "CPF ou CNPJ com 11 ou 14 dígitos" })
  @Matches(/^(?:\d{11}|\d{14})$/) document!: string;
}
export class AddressDto {
  @ApiProperty({ example: "Rua das Flores" })
  @IsString() @Length(2, 160) @Matches(/\S/) street!: string;
  @ApiProperty({ example: "10A" })
  @IsString() @Length(1, 20) @Matches(/\S/) number!: string;
  @ApiPropertyOptional({ example: "Apto 4" })
  @ValidateIf(supplied) @IsString() @Length(1, 100) @Matches(/\S/) complement?: string;
  @ApiProperty({ example: "Centro" })
  @IsString() @Length(2, 100) @Matches(/\S/) neighborhood!: string;
  @ApiProperty({ example: "São Paulo" })
  @IsString() @Length(2, 100) @Matches(/\S/) city!: string;
  @ApiProperty({ example: "SP", pattern: "^[A-Z]{2}$" })
  @Matches(/^[A-Z]{2}$/) state!: string;
  @ApiProperty({ example: "01001000", pattern: "^[0-9]{8}$" })
  @Matches(/^\d{8}$/) zipCode!: string;
}
export class ItemDto {
  @ApiProperty({ example: "Livro" })
  @IsString() @Length(2, 160) @Matches(/\S/) description!: string;
  @ApiProperty({ type: "integer", example: 2550, minimum: 1, maximum: 100000000 })
  @IsInt() @Min(1) @Max(100000000) priceCents!: number;
}

export class CreateOrderDto {
  @ApiProperty({ format: "date", example: "2030-07-19" })
  @Matches(dateOnly) @IsDateString({ strict: true }) deliveryDate!: string;
  @ApiProperty()
  @IsObject() @ValidateNested() @Type(() => CustomerDto) customer!: CustomerDto;
  @ApiProperty()
  @IsObject() @ValidateNested() @Type(() => AddressDto) address!: AddressDto;
  @ApiProperty({ type: [ItemDto], minItems: 1, maxItems: 100 })
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(100)
  @IsObject({ each: true }) @ValidateNested({ each: true }) @Type(() => ItemDto) items!: ItemDto[];
}
