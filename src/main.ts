import "reflect-metadata";
import { createApp } from "./app";

async function main() {
  const app = await createApp();
  await app.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? "127.0.0.1");
}
main().catch(() => {
  console.error("Erro ao iniciar. Confira a porta, JWT_SECRET e o banco.");
  process.exit(1);
});
