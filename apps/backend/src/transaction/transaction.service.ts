import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Transaction } from './entities/transaction.entity';
import { Between, ILike, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { CsvUploadItemDto } from '../csvupload/dto/upload-csv.dto';
import { TransactionType } from './entities/transaction-type.entity';
import { createObjectCsvStringifier } from 'csv-writer';

type FilterParams = { userId: string; amount?: number; transactionDate?: number; transactionTypeId?: string | string[]; description?: string };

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

  public findTransactionsForTimePeriod(userId: string, timeUnitCount: number, timeUnit: string): Promise<Transaction[]> {
    const MS_IN_DAYS = 24 * 60 * 60 * 1000;

    const daysInTimeUnit = this.mapTimeUnitToCount(timeUnitCount, timeUnit);
    const dateNow = Date.now();
    const startDate = dateNow - daysInTimeUnit * MS_IN_DAYS;

    return this.transactionRepository.find({
      where: {
        userId,
        transactionDate: MoreThanOrEqual(startDate),
      },
    });
  }

  protected mapTimeUnitToCount(timeUnitCount: number, timeUnit: string) {
    const timeUnitCountDaysMap: Record<string, (count: number) => number> = {
      days: (count) => count,
      weeks: (count) => count * 7,
      months: (count) => count * 30,
      years: (count) => count * 365,
    };

    const timeUnitMapElement = timeUnitCountDaysMap[timeUnit];

    if (!timeUnitMapElement) {
      throw new Error('Invalid time unit');
    }

    return timeUnitMapElement(timeUnitCount);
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

  public findTransactionWithFilters({ userId, amount, transactionDate, transactionTypeId, description }: FilterParams): Promise<Transaction[]> {
    const query = this.transactionRepository.createQueryBuilder('transaction').where('transaction.userId = :userId', { userId });

    if (amount !== undefined) {
      query.andWhere('transaction.amount = :amount', { amount });
    }

    if (transactionDate !== undefined) {
      query.andWhere('transaction.transactionDate = :transactionDate', { transactionDate });
    }

    if (transactionTypeId !== undefined) {
      if (Array.isArray(transactionTypeId)) {
        query.andWhere('transaction.transactionTypeId IN (:...transactionTypeIds)', { transactionTypeIds: transactionTypeId });
      } else {
        query.andWhere('transaction.transactionTypeId = :transactionTypeId', { transactionTypeId });
      }
    }

    if (description) {
      query.andWhere('transaction.description ILIKE :description', { description: `%${description}%` });
    }

    return query.getMany();
  }

  public async getIncomeAndExpenses(userId: string): Promise<{ income: number; expense: number }> {
    const result: { income: string; expense: string } | undefined = await this.transactionRepository
      .createQueryBuilder('transaction')
      .select([
        `SUM(CASE WHEN transaction.amount > 0 THEN transaction.amount ELSE 0 END) AS income`,
        `SUM(CASE WHEN transaction.amount < 0 THEN -transaction.amount ELSE 0 END) AS expense`,
      ])
      .where('transaction.userId = :userId', { userId })
      .getRawOne();

    return {
      income: result ? parseFloat(result.income) : 0,
      expense: result ? parseFloat(result.expense) : 0,
    };
  }

  public async deleteTransaction(transactionId: string): Promise<void> {
    await this.transactionRepository.delete(transactionId).then(() => {
      return;
    });
  }

  public async editTransaction(userId: string, transactionId: string, transactionDto: CsvUploadItemDto): Promise<Transaction> {
    const existingTransaction = await this.transactionRepository.findOne({
      where: { id: transactionId, userId },
      relations: ['transactionType'],
    });

    if (!existingTransaction) {
      throw new Error('Transaction not found or does not belong to the user');
    }

    existingTransaction.amount = transactionDto.amount;
    existingTransaction.description = transactionDto.description;
    existingTransaction.transactionDate = transactionDto.transactionDate;

    if (transactionDto.transactionTypeId) {
      const transactionType = new TransactionType();
      transactionType.id = transactionDto.transactionTypeId;
      existingTransaction.transactionType = transactionType;
    }

    return this.transactionRepository.save(existingTransaction);
  }

  public async exportTransactionsToCsvString(userId: string, fromTimeStamp: number, toTimeStamp: number): Promise<string> {
    const transactions = await this.transactionRepository.find({
      where: {
        userId,
        transactionDate: Between(fromTimeStamp, toTimeStamp),
      },
    });

    const csvStringifier = createObjectCsvStringifier({
      header: [
        { id: 'description', title: 'Description' },
        { id: 'amount', title: 'Amount' },
        { id: 'transactionDate', title: 'Transaction Date' },
        { id: 'transactionType', title: 'Transaction Type' },
      ],
    });

    const records = transactions.map((transaction) => ({
      description: transaction.description ?? 'N/A',
      amount: transaction.amount,
      transactionDate: new Date(Number(transaction.transactionDate)).toISOString(),
      transactionType: transaction.transactionType?.name || 'N/A',
    }));

    const header = csvStringifier.getHeaderString();
    const body = csvStringifier.stringifyRecords(records);

    return header + body;
  }
}
