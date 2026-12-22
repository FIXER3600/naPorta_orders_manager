import {
	Body, CanActivate, Controller, ExecutionContext, HttpCode, Injectable,
	Post, UnauthorizedException
} from "@nestjs/common";
import { IsEmail, MaxLength, IsString, Length } from "class-validator";
import { DataSource } from "typeorm";
import { JwtService } from "@nestjs/jwt";
import { verifyPassword } from "./password";
import { Operator } from "./entities/operator.entity";

class LoginDTO {
	@IsEmail() @MaxLength(254) email!: string;
	@IsString() @Length(12, 128) password!: string;
}

@Controller("auth")
export class AuthController {
	constructor(private db: DataSource, private jwt: JwtService) { }

	@Post("login") @HttpCode(200)
	async login(@Body() input: LoginDTO) {
		const user = await this.db.getRepository(Operator).findOne({
			where: { email: input.email.toLowerCase() },
			select: { id: true, passwordHash: true }
		});
		const hash = user?.passwordHash ?? "0".repeat(32) + ":" + "0".repeat(128);
		const valid = await verifyPassword(input.password, hash);
		if (!user || !valid) throw new UnauthorizedException("Credenciais inválidas");
		return { accessToken: await this.jwt.signAsync({ sub: user.id }), tokenType: "Bearer" };
	}
}

export type AuthRequest = { headers: { authorization?: string }; operatorId: string };

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(private jwt: JwtService) {}
  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<AuthRequest>();
    const token = /^Bearer (\S+)$/i.exec(req.headers.authorization ?? "")?.[1];
    if (!token) throw new UnauthorizedException();
    try {
      const claims = await this.jwt.verifyAsync(token);
      if (typeof claims.sub !== "string" || !claims.sub || !claims.exp)
        throw new UnauthorizedException();
      req.operatorId = claims.sub;
      return true;
    } catch { throw new UnauthorizedException(); }
  }
}