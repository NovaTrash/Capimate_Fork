import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column('decimal', { precision: 10, scale: 2 })
  amount: number;

  @Column('date')
  transactionDate: Date;

  @Column({ nullable: true })
  transactionTypeId: string;

  @Column({ nullable: true })
  description: string;
}
