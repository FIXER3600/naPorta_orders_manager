import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn, PrimaryGeneratedColumn, Relation } from "typeorm";
import { Order } from "./order.entity";

@Entity("order_addresses")
export class OrderAddress {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @Column({ length: 160 }) street!: string;
  @Column({ length: 20 }) number!: string;
  @Column({ type: "varchar", length: 100, nullable: true }) complement!: string | null;
  @Column({ length: 100 }) neighborhood!: string;
  @Column({ length: 100 }) city!: string;
  @Column({ length: 2 }) state!: string;
  @Column({ length: 8 }) zipCode!: string;

  @OneToOne(() => Order, order => order.address, { nullable: false })
  @JoinColumn({ name: "order_id" })
  order!: Relation<Order>;
}