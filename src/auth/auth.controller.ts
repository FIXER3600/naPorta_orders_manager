import { Body, Controller, HttpCode, Post } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from "@nestjs/swagger";
import { AuthService } from "./auth.service";
import { LoginDto } from "./login.dto";

@ApiTags("Autenticação")
@Controller("auth")
export class AuthController {
  constructor(private auth: AuthService) { }

  @Post("login")
  @HttpCode(200)
  @ApiOperation({ summary: "Obter um token de acesso" })
  @ApiOkResponse({ description: "Token válido por uma hora", example: { accessToken: "<JWT>", tokenType: "Bearer" } })
  @ApiUnauthorizedResponse({ description: "E-mail ou senha inválidos" })
  login(@Body() input: LoginDto) {
    return this.auth.login(input);
  }
}
