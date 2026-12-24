import { Column, Entity, OneToMany, PrimaryGeneratedColumn, Relation, Unique } from "typeorm";
import { Order } from "./order.entity";

@Entity("customers")
@Unique(["operatorId", "document"])
export class Customer {
	@PrimaryGeneratedColumn("uuid") id!: string;
	@Column({ length: 120 }) name!: string;
	@Column("uuid", { name: "operator_id", select: false }) operatorId!: string;
	@Column({ length: 14 }) document!: string;

	@OneToMany(() => Order, order => order.customer)
	orders!: Relation<Order[]>;
}
