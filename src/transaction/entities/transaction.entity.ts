import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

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

  @Column({ nullable: true })
  description: string;
}
