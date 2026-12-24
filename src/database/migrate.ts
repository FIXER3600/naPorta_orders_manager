import { database } from "./data-source";

async function migrate() {
  const db = await database(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL).initialize();
  try {
    const applied = await db.runMigrations();
    console.log("Migrations aplicadas:", applied.length);
  } finally { await db.destroy(); }
}
migrate().catch(() => {
  console.error("Falha na migration. Confira a conexão e as migrations registradas em src/database/data-source.ts.");
  process.exitCode = 1;
});
