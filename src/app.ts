import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";

export async function createApp(customSwaggerUiPath?: string) {
  const app = await NestFactory.create(AppModule, { abortOnError: false });
  app.useGlobalPipes(new ValidationPipe({
    transform: true, whitelist: true, forbidNonWhitelisted: true,
    validationError: { target: false, value: false }
  }));
  const config = new DocumentBuilder()
    .setTitle("naPorta · Pedidos")
    .setDescription("Crie sua conta em **POST /auth/register** e faça login em **POST /auth/login**. Em **Authorize**, cole apenas o valor de **accessToken**. O token vale por uma hora. Cada conta acessa apenas os próprios pedidos.")
    .setVersion("1.0")
    .addTag("Autenticação")
    .addTag("Pedidos")
    .addBearerAuth()
    .build();
  SwaggerModule.setup("docs", app, () => SwaggerModule.createDocument(app, config), {
    customSiteTitle: "naPorta | API de pedidos",
    customSwaggerUiPath,
    raw: ["json"],
    swaggerOptions: { defaultModelsExpandDepth: -1, validatorUrl: null }
  });
  app.enableShutdownHooks();
  return app;
}
