import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { TransactionType } from '../../transaction/entities/transaction-type.entity';


@Entity()
export class Budget {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('float')
  amount: number;

  @ManyToOne(() => TransactionType, { eager: true })
  @JoinColumn({ name: 'transactionTypeId' })
  transactionType: TransactionType;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'userId' })
  user: User;
}