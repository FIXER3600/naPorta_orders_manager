import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsString, Length, MaxLength } from "class-validator";

export class LoginDto {
  @ApiProperty({ format: "email", example: "demo@example.com" })
  @IsEmail() @MaxLength(254) email!: string;
  @ApiProperty({ format: "password", minLength: 12, maxLength: 128, example: "SUBSTITUA_PELA_SENHA" })
  @IsString() @Length(12, 128) password!: string;
}
