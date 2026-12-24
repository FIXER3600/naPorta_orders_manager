import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { DataSource } from "typeorm";
import { LoginDto } from "./login.dto";
import { Operator } from "./operator.entity";
import { verifyPassword } from "./password";

@Injectable()
export class AuthService {
  constructor(private db: DataSource, private jwt: JwtService) { }

  async login(input: LoginDto) {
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
