import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Transaction } from './entities/transaction.entity';
import { LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { CsvUploadItemDto } from '../csvupload/dto/upload-csv.dto';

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
        transactionDate: MoreThanOrEqual(new Date().setMonth(new Date().getMonth() - numberOfMonths)),
      },
    });
  }

  public createTransactionManually(userId: string, dtoTransaction: CsvUploadItemDto): Promise<Transaction> {
    const newTransaction = new Transaction();
    newTransaction.userId = userId;
    newTransaction.amount = dtoTransaction.amount;
    newTransaction.description = dtoTransaction.description;
    newTransaction.transactionDate = dtoTransaction.transactionDate;

    if (dtoTransaction.transactionTypeId) {
      newTransaction.transactionTypeId = dtoTransaction.transactionTypeId;
      newTransaction.transactionTypeId = dtoTransaction.transactionTypeId;
    }
    return this.createTransaction(newTransaction);
  }

  public findTransactionsAboveAmount(userId: string, amount: number): Promise<Transaction[]> {
    return this.transactionRepository.find({ where: { userId, amount: MoreThanOrEqual(amount) } });
  }
  public findTransactionsUnderAmount(userId: string, amount: number): Promise<Transaction[]> {
    return this.transactionRepository.find({ where: { userId: userId, amount: LessThanOrEqual(amount) } });
  }
}
