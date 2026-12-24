import { Body, Controller, HttpCode, Post } from "@nestjs/common";
import {
  ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse,
  ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse
} from "@nestjs/swagger";
import { AuthService } from "./auth.service";
import { LoginDto } from "./login.dto";
import { RegisterDto } from "./register.dto";

@ApiTags("Autenticação")
@Controller("auth")
export class AuthController {
  constructor(private auth: AuthService) { }

  @Post("register")
  @ApiOperation({
    summary: "Criar uma conta",
    description: "Use seu nome, um e-mail único e uma senha de 12 a 128 caracteres. Depois, faça login para obter o token."
  })
  @ApiCreatedResponse({
    description: "Conta criada",
    example: { id: "e76d0e8f-2e9b-4801-a565-aef72449fa52", name: "Ana Silva", email: "seu.email@example.com" }
  })
  @ApiBadRequestResponse({ description: "Nome, e-mail ou senha inválidos" })
  @ApiConflictResponse({ description: "E-mail já cadastrado" })
  register(@Body() input: RegisterDto) {
    return this.auth.register(input);
  }

  @Post("login")
  @HttpCode(200)
  @ApiOperation({ summary: "Obter um token de acesso" })
  @ApiOkResponse({ description: "Token válido por uma hora", example: { accessToken: "<JWT>", tokenType: "Bearer" } })
  @ApiUnauthorizedResponse({ description: "E-mail ou senha inválidos" })
  login(@Body() input: LoginDto) {
    return this.auth.login(input);
  }
}
