import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Relation } from "typeorm";
import { Order } from "./order.entity";

@Entity("order_items")
export class OrderItem {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @Column() position!: number;
  @Column({ length: 160 }) description!: string;
  @Column({ name: "price_cents", type: "integer" }) priceCents!: number;

  @ManyToOne(() => Order, order => order.items, { nullable: false })
  @JoinColumn({ name: "order_id" })
  order!: Relation<Order>;
}