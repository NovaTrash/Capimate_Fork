import { Entity, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Transaction } from './transaction.entity';
import { TransactionType } from './transactiontype.entity';

@Entity()
export class TransactionHasType {
  @PrimaryColumn()
  transactionId: string;

  @PrimaryColumn()
  transactionTypeId: string;

  @ManyToOne(() => Transaction, (transaction) => transaction.id, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'transactionId' })
  transaction: Transaction;

  @ManyToOne(() => TransactionType, (transactionType) => transactionType.id, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'transactionTypeId' })
  transactionType: TransactionType;
}
