import { Column, Entity, OneToMany, PrimaryGeneratedColumn, Relation } from "typeorm";
import { Order } from "./order.entity";

@Entity("customers")
export class Customer {
	@PrimaryGeneratedColumn("uuid") id!: string;
	@Column({ length: 120 }) name!: string;
	@Column({ length: 14, unique: true }) document!: string;

	@OneToMany(() => Order, order => order.customer)
	orders!: Relation<Order[]>;
}
