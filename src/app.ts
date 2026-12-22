import { Module, ValidationPipe, Injectable, OnApplicationShutdown } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { NestFactory } from "@nestjs/core";
import { DataSource } from "typeorm";
import { database } from "./db";
import { AuthController, JwtGuard } from "./auth";
import { OrdersController } from "./controller/orders.controller";
import { OrdersService } from "./service/orders.service";

@Injectable()
class CloseDatabase implements OnApplicationShutdown {
  constructor(private db: DataSource) {}
  async onApplicationShutdown() {
    if (this.db.isInitialized) await this.db.destroy();
  }
}

@Module({
  imports: [JwtModule.registerAsync({ useFactory: () => {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) throw new Error("Configure JWT_SECRET com 32 ou mais caracteres");
    return {
      secret,
      signOptions: { algorithm: "HS256" as const, expiresIn: 3600, issuer: "rota-api", audience: "portal" },
      verifyOptions: { algorithms: ["HS256" as const], issuer: "rota-api", audience: "portal" }
    };
  } })],
  controllers: [AuthController, OrdersController],
  providers: [JwtGuard, OrdersService, CloseDatabase,
    { provide: DataSource, useFactory: () => database().initialize() }]
})
class AppModule {}

export async function createApp() {
  const app = await NestFactory.create(AppModule, { abortOnError: false });
  app.useGlobalPipes(new ValidationPipe({
    transform: true, whitelist: true, forbidNonWhitelisted: true,
    validationError: { target: false, value: false }
  }));
  app.enableShutdownHooks();
  return app;
}
