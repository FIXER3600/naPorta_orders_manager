import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

export type EventType = "ORDER" | "ADDRESS" | "ITEM";
export type Action = "CREATE" | "UPDATE" | "DELETE";

@Entity("order_audit_logs")
export class OrderAuditLog {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @Column("uuid", { name: "order_id" }) orderId!: string;
  @Column("uuid", { name: "operator_id" }) operatorId!: string;
  @Column("uuid", { name: "entity_id" }) entityId!: string;
  @Column({ name: "entity_type", type: "varchar" }) entityType!: EventType;
  @Column("varchar") action!: Action;
  @Column("jsonb") changes!: Record<string, unknown>;
  @CreateDateColumn({ type: "timestamptz" }) createdAt!: Date;
}
