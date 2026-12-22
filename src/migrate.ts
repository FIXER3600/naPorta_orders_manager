import { database } from "./db";

async function migrate() {
  const db = await database().initialize();
  try {
    const applied = await db.runMigrations();
    console.log("Migrations aplicadas:", applied.length);
  } finally { await db.destroy(); }
}
migrate().catch(() => {
  console.error("Falha na migration. Confira a conexão e use um banco novo para este modelo.");
  process.exitCode = 1;
});