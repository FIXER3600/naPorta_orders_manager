import { randomUUID } from "node:crypto";
import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { DataSource } from "typeorm";
import { LoginDto } from "./login.dto";
import { Operator } from "./operator.entity";
import { RegisterDto } from "./register.dto";
import { hashPassword, verifyPassword } from "./password";

@Injectable()
export class AuthService {
  constructor(private db: DataSource, private jwt: JwtService) { }

  async register({ name, email, password }: RegisterDto) {
    const user = { id: randomUUID(), name, email };
    const passwordHash = await hashPassword(password);
    const result = await this.db.createQueryBuilder().insert().into(Operator)
      .values({ ...user, passwordHash }).orIgnore().returning("id").execute();
    if (!result.raw.length) throw new ConflictException("E-mail já cadastrado");
    return user;
  }

  async login(input: LoginDto) {
    const user = await this.db.getRepository(Operator).findOne({
      where: { email: input.email },
      select: { id: true, passwordHash: true }
    });
    const hash = user?.passwordHash ?? "0".repeat(32) + ":" + "0".repeat(128);
    const valid = await verifyPassword(input.password, hash);
    if (!user || !valid) throw new UnauthorizedException("Credenciais inválidas");
    return { accessToken: await this.jwt.signAsync({ sub: user.id }), tokenType: "Bearer" };
  }
}
