import { Test, TestingModule } from '@nestjs/testing';
import { TransactionService } from './transaction.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Transaction } from './entities/transaction.entity';
import { MoreThanOrEqual, Repository } from 'typeorm';

describe('TransactionService', () => {
  let service: TransactionService;
  let repository: Repository<Transaction>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionService,
        {
          provide: getRepositoryToken(Transaction),
          useValue: {
            find: jest.fn(),
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<TransactionService>(TransactionService);
    repository = module.get<Repository<Transaction>>(getRepositoryToken(Transaction));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all transactions', async () => {
    const result: Transaction[] = [
      {
        id: '1',
        userId: 'user1',
        amount: 100.0,
        transactionDate: new Date().getTime(),
        transactionTypeId: 'type1',
        description: 'Test Transaction',
      },
    ];
    jest.spyOn(repository, 'find').mockResolvedValue(result);

    const transactions = await service.findAll();
    expect(transactions).toEqual(result);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repository.find).toHaveBeenCalled();
  });

  it('should return transactions by userId', async () => {
    const result: Transaction[] = [
      {
        id: '1',
        userId: 'user1',
        amount: 100.0,
        transactionDate: new Date().getTime(),
        transactionTypeId: 'type1',
        description: 'Test Transaction',
      },
    ];
    const userId = 'user1';
    jest.spyOn(repository, 'find').mockResolvedValue(result);

    const transactions = await service.findAllByUserId(userId);
    expect(transactions).toEqual(result);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repository.find).toHaveBeenCalledWith({ where: { userId } });
  });

  it('should return transactions for the last number of months', async () => {
    const result: Transaction[] = [
      {
        id: '1',
        userId: 'user1',
        amount: 100.0,
        transactionDate: new Date().getTime(),
        transactionTypeId: 'type1',
        description: 'Test Transaction',
      },
    ];
    const userId = 'user1';
    const numberOfMonths = 3;
    const dateThreshold = new Date();
    dateThreshold.setMonth(dateThreshold.getMonth() - numberOfMonths);

    jest.spyOn(repository, 'find').mockResolvedValue(result);

    const transactions = await service.findTransactionsForMonths(userId, numberOfMonths);
    expect(transactions).toEqual(result);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repository.find).toHaveBeenCalledWith({
      where: {
        userId,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        transactionDate: expect.objectContaining({
          _type: 'moreThanOrEqual',
          _value: dateThreshold.getTime(),
        }),
      },
    });
  });

  it('should create a transaction', async () => {
    const transaction: Transaction = {
      id: '1',
      userId: 'user1',
      amount: 100.0,
      transactionDate: new Date().getTime(),
      transactionTypeId: 'type1',
      description: 'Test Transaction',
    };
    jest.spyOn(repository, 'save').mockResolvedValue(transaction);

    const result = await service.createTransaction(transaction);
    expect(result).toEqual(transaction);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repository.save).toHaveBeenCalledWith(transaction);
  });
});
