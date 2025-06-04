import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { TransactionType } from './transaction-type.entity';

@Entity()
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column('decimal', { precision: 10, scale: 2 })
  amount: number;

  @Column('bigint')
  transactionDate: number;

  @Column({ nullable: true })
  transactionTypeId: string;

  @ManyToOne(() => TransactionType, { nullable: true, eager: true })
  @JoinColumn({ name: 'transactionTypeId' })
  transactionType: TransactionType;

  @Column({ nullable: true })
  description: string;
}
