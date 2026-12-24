import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  ArrayMaxSize, ArrayMinSize, IsArray, IsDateString, IsEnum, IsInt, IsObject, IsString,
  IsUUID, Length, Matches, Max, Min, ValidateIf, ValidateNested
} from "class-validator";
import { Status } from "../entities/order.entity";
import { CustomerDto, ItemDto } from "./create-order.dto";
import { dateOnly, supplied } from "./fields";

export class PatchAddressDto {
  @ApiPropertyOptional({ example: "Rua das Flores" })
  @ValidateIf(supplied) @IsString() @Length(2, 160) @Matches(/\S/) street?: string;
  @ApiPropertyOptional({ example: "10A" })
  @ValidateIf(supplied) @IsString() @Length(1, 20) @Matches(/\S/) number?: string;
  @ApiPropertyOptional({ type: String, nullable: true, description: "Envie null para limpar" })
  @ValidateIf((_obj, value) => value != null)
  @IsString() @Length(1, 100) @Matches(/\S/) complement?: string | null;
  @ApiPropertyOptional({ example: "Centro" })
  @ValidateIf(supplied) @IsString() @Length(2, 100) @Matches(/\S/) neighborhood?: string;
  @ApiPropertyOptional({ example: "São Paulo" })
  @ValidateIf(supplied) @IsString() @Length(2, 100) @Matches(/\S/) city?: string;
  @ApiPropertyOptional({ example: "SP", pattern: "^[A-Z]{2}$" })
  @ValidateIf(supplied) @Matches(/^[A-Z]{2}$/) state?: string;
  @ApiPropertyOptional({ example: "01001000", pattern: "^[0-9]{8}$" })
  @ValidateIf(supplied) @Matches(/^\d{8}$/) zipCode?: string;
}

export class EditItemDto {
  @ApiProperty({ format: "uuid" })
  @IsUUID() id!: string;
  @ApiPropertyOptional({ example: "Livro" })
  @ValidateIf(supplied) @IsString() @Length(2, 160) @Matches(/\S/) description?: string;
  @ApiPropertyOptional({ type: "integer", example: 2550, minimum: 1, maximum: 100000000 })
  @ValidateIf(supplied) @IsInt() @Min(1) @Max(100000000) priceCents?: number;
}

export class PatchItemsDto {
  @ApiPropertyOptional({ type: [ItemDto], minItems: 1, maxItems: 100 })
  @ValidateIf(supplied) @IsArray() @ArrayMinSize(1) @ArrayMaxSize(100)
  @IsObject({ each: true }) @ValidateNested({ each: true }) @Type(() => ItemDto)
  add?: ItemDto[];

  @ApiPropertyOptional({ type: [EditItemDto], minItems: 1, maxItems: 100 })
  @ValidateIf(supplied) @IsArray() @ArrayMinSize(1) @ArrayMaxSize(100)
  @IsObject({ each: true }) @ValidateNested({ each: true }) @Type(() => EditItemDto)
  update?: EditItemDto[];

  @ApiPropertyOptional({ type: [String], format: "uuid", minItems: 1, maxItems: 100 })
  @ValidateIf(supplied) @IsArray() @ArrayMinSize(1) @ArrayMaxSize(100)
  @IsUUID("all", { each: true }) remove?: string[];
}

export class UpdateOrderDto {
  @ApiPropertyOptional({ enum: Status })
  @ValidateIf(supplied) @IsEnum(Status) status?: Status;
  @ApiPropertyOptional({ format: "date", example: "2030-07-19" })
  @ValidateIf(supplied) @Matches(dateOnly) @IsDateString({ strict: true }) deliveryDate?: string;
  @ApiPropertyOptional()
  @ValidateIf(supplied) @IsObject() @ValidateNested() @Type(() => CustomerDto) customer?: CustomerDto;
  @ApiPropertyOptional()
  @ValidateIf(supplied) @IsObject() @ValidateNested() @Type(() => PatchAddressDto) address?: PatchAddressDto;
  @ApiPropertyOptional()
  @ValidateIf(supplied) @IsObject() @ValidateNested() @Type(() => PatchItemsDto) items?: PatchItemsDto;
}
