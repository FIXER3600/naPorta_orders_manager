import { Column, Entity, OneToMany, PrimaryColumn, Relation } from "typeorm";
import { Order } from "../orders/entities/order.entity";

@Entity("operators")
export class Operator {
	@PrimaryColumn("uuid") id!: string;
	@Column({ length: 120 }) name!: string;
	@Column({ unique: true }) email!: string;
	@Column({ select: false }) passwordHash!: string

	@OneToMany(() => Order, order => order.createdBy)
	orders!: Relation<Order[]>
}
