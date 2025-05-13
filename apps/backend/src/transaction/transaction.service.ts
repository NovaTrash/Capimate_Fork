import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Transaction } from './entities/transaction.entity';
import { Between, ILike, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { CsvUploadItemDto } from '../csvupload/dto/upload-csv.dto';
import { TransactionType } from './entities/transaction-type.entity';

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

  public findTransactionsForMonths(userId: string, numberOfMonths: number): Promise<Transaction[]> {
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
      const transactionType = new TransactionType();
      transactionType.id = dtoTransaction.transactionTypeId;
      newTransaction.transactionType = transactionType;
    }

    return this.createTransaction(newTransaction);
  }

  public findTransactionsAboveAmount(userId: string, amount: number): Promise<Transaction[]> {
    return this.transactionRepository.find({
      where: { userId, amount: MoreThanOrEqual(amount) },
    });
  }

  public findTransactionsUnderAmount(userId: string, amount: number): Promise<Transaction[]> {
    return this.transactionRepository.find({
      where: { userId, amount: LessThanOrEqual(amount) },
    });
  }

  public findTransactionsByTransactionType(userId: string, transactionTypeId: string): Promise<Transaction[]> {
    return this.transactionRepository.find({
      where: {
        userId,
        transactionType: { id: transactionTypeId },
      },
      relations: ['transactionType'],
    });
  }

  public findTransactionsByKeywordInDescription(userId: string, keyword: string): Promise<Transaction[]> {
    return this.transactionRepository.find({
      where: {
        userId,
        description: ILike(`%${keyword}%`),
      },
    });
  }

  public findTransactionsBetweenDates(userId: string, fromTimeStamp: number, toTimeStamp: number): Promise<Transaction[]> {
    return this.transactionRepository.find({
      where: {
        userId,
        transactionDate: Between(fromTimeStamp, toTimeStamp),
      },
    });
  }
}
