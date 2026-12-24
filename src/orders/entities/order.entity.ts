import { Column, CreateDateColumn, DeleteDateColumn, Entity, Generated, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, Relation, UpdateDateColumn } from "typeorm";
import { Customer } from "./customer.entity";
import { Operator } from "../../auth/operator.entity";
import { OrderAddress } from "./order-address.entity";
import { OrderItem } from "./order-item.entity";

export enum Status {
	PENDING = "PENDING",
	IN_TRANSIT = "IN_TRANSIT",
	DELIVERED = "DELIVERED",
	CANCELED = "CANCELED",
}

@Entity("orders")
export class Order {
	@PrimaryGeneratedColumn("uuid") id!: string;
	@Column({ type: "integer", unique: true })
	@Generated("increment") number!: number;
	@Column("date") deliveryDate!: string;
	@Column({ type: "varchar", default: Status.PENDING }) status!: Status;
	@CreateDateColumn({ type: "timestamptz" }) createdAt!: Date;
	@UpdateDateColumn({ type: "timestamptz" }) updatedAt!: Date;
	@DeleteDateColumn({ type: "timestamptz" }) deletedAt!: Date | null;

	@ManyToOne(() => Operator, user => user.orders, { nullable: false })
	@JoinColumn({ name: "created_by_id" })
	createdBy!: Relation<Operator>;

	@ManyToOne(() => Customer, customer => customer.orders, { nullable: false })
	@JoinColumn({ name: "customer_id" })
	customer!: Relation<Customer>;

	@OneToOne(() => OrderAddress, address => address.order)
	address!: Relation<OrderAddress>;

	@OneToMany(() => OrderItem, item => item.order)
	items!: Relation<OrderItem[]>;
}
