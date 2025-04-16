import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { TransactionType } from './transactiontype.entity';

@Entity()
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  amount: number;

  @Column()
  transactionTypes: string;

  @Column('date')
  transactionDate: string;

  @Column({ nullable: true })
  description: string;
}
