import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Transaction } from './entities/transaction.entity';
import { MoreThanOrEqual, Repository } from 'typeorm';

@Injectable()
export class TransactionService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
  ) {}

  public findAll(): Promise<Transaction[]> {
    return this.transactionRepository.find();
  }

  public findAllByUserId(userId: string): Promise<Transaction[]> {
    return this.transactionRepository.find({ where: { userId } });
  }

  public createTransaction(transaction: Transaction): Promise<Transaction> {
    return this.transactionRepository.save(transaction);
  }

  public findTransactionsForMonths(userId: string, numberOfMonths: number) {
    return this.transactionRepository.find({
      where: {
        userId,
        transactionDate: MoreThanOrEqual(
          new Date().setMonth(new Date().getMonth() - numberOfMonths),
        ),
      },
    });
  }
}
