import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity()
export class TimeOffRequest {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    employeeId!: string;

    @Column()
    locationId!: string;

    @Column()
    days!: number;

    @Column()
    status!: string;

    @CreateDateColumn()
    createdAt!: Date;

    @Column({ nullable: true })
    reason?: string;
}