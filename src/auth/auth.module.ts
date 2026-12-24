import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { DatabaseModule } from "../database/database.module";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtGuard } from "./jwt.guard";

@Module({
  imports: [DatabaseModule, JwtModule.registerAsync({
    useFactory: () => {
      const secret = process.env.JWT_SECRET;
      if (!secret || secret.length < 32) throw new Error("Configure JWT_SECRET com 32 ou mais caracteres");
      return {
        secret,
        signOptions: { algorithm: "HS256" as const, expiresIn: 3600, issuer: "rota-api", audience: "portal" },
        verifyOptions: { algorithms: ["HS256" as const], issuer: "rota-api", audience: "portal" }
      };
    }
  })],
  controllers: [AuthController],
  providers: [AuthService, JwtGuard],
  exports: [JwtModule, JwtGuard]
})
export class AuthModule { }
