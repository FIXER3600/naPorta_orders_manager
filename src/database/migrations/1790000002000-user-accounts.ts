import type { MigrationInterface, QueryRunner } from "typeorm";

export class UserAccounts1790000002000 implements MigrationInterface {
  async up(q: QueryRunner) {
    await q.query("ALTER TABLE operators ADD COLUMN name varchar(120)");
    await q.query(`UPDATE operators SET name = CASE WHEN email = 'demo@example.com'
      THEN 'Demonstração' ELSE left(split_part(email, '@', 1), 120) END`);
    await q.query("ALTER TABLE operators ALTER COLUMN name SET NOT NULL");
    await q.query("ALTER TABLE customers ADD COLUMN operator_id uuid REFERENCES operators(id)");
    // Antes do cadastro público, só o operador de demonstração criava clientes.
    // Inclua pedidos excluídos e preserve clientes sem pedidos após a troca de destinatário.
    await q.query(`UPDATE customers c SET operator_id = COALESCE(
      (SELECT DISTINCT o.created_by_id FROM orders o WHERE o.customer_id = c.id),
      (SELECT id FROM operators WHERE email = 'demo@example.com')
    )`);
    await q.query(`ALTER TABLE customers
      ALTER COLUMN operator_id SET NOT NULL,
      DROP CONSTRAINT customers_document_key,
      ADD CONSTRAINT customers_operator_document_key UNIQUE (operator_id, document)`);
  }

  async down() {
    throw new Error("Reversão manual necessária para preservar os nomes e os clientes de cada conta.");
  }
}
