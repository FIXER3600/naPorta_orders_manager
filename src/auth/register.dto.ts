import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsString, Length } from "class-validator";
import { LoginDto } from "./login.dto";

export class RegisterDto extends LoginDto {
  @ApiProperty({ example: "Ana Silva", minLength: 2, maxLength: 120 })
  @Transform(({ value }) => typeof value === "string" ? value.trim() : value)
  @IsString() @Length(2, 120) name!: string;
}
