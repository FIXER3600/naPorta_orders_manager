import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsEmail, IsString, Length, Matches, MaxLength } from "class-validator";

export class LoginDto {
  @ApiProperty({ format: "email", example: "seu.email@example.com" })
  @Transform(({ value }) => typeof value === "string" ? value.trim().toLowerCase() : value)
  @IsEmail() @MaxLength(254) email!: string;
  @ApiProperty({ format: "password", minLength: 12, maxLength: 128, example: "", description: "Senha de 12 a 128 caracteres" })
  @IsString() @Length(12, 128) @Matches(/\S/) password!: string;
}
