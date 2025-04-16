import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { TransactionType } from './transactiontype.entity';

@Entity()
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  amount: number;

  @ManyToMany(() => TransactionType, { cascade: true })
  @JoinTable()
  transactionTypes: TransactionType[] = [];

  @Column('date')
  transactionDate: Date;

  @Column({ nullable: true })
  description: string;
}
