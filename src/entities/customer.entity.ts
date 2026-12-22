import { Column, Entity, OneToMany, PrimaryColumn, Relation } from "typeorm";
import { Order } from "./order.entity";


@Entity("customer")
export class Customer {
	@PrimaryColumn("uuid") id!: string;
	@Column({ length: 120 }) name!: string;
	@Column({ length: 14, unique: true }) document!: string;

	@OneToMany(() => Order, order => order.customer)
	orders!: Relation<Order[]>
}