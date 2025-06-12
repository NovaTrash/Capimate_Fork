import { Test, TestingModule } from '@nestjs/testing';
import { TransactionService } from './transaction.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Transaction } from './entities/transaction.entity';
import { Repository, MoreThanOrEqual, LessThanOrEqual, ILike } from 'typeorm';
import { CsvUploadItemDto } from '../csvupload/dto/upload-csv.dto';

describe('TransactionService', () => {
  let service: TransactionService;
  let repository: Repository<Transaction>;

  const mockQueryBuilder: any = {
    select: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getRawOne: jest.fn().mockResolvedValue({
      income: '1500.00',
      expense: '750.00',
    }),
    getMany: jest.fn().mockResolvedValue([]),
  };

  const mockRepository = {
    find: jest.fn(),
    save: jest.fn(),
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
    delete: jest.fn().mockReturnValue(mockQueryBuilder),
    findOne: jest.fn().mockReturnValue(mockQueryBuilder),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionService,
        {
          provide: getRepositoryToken(Transaction),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<TransactionService>(TransactionService);
    repository = module.get<Repository<Transaction>>(getRepositoryToken(Transaction));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all transactions', async () => {
    const mockData = [{ id: '1' }] as Transaction[];
    mockRepository.find.mockResolvedValue(mockData);

    const result = await service.findAll();
    expect(result).toEqual(mockData);
    expect(mockRepository.find).toHaveBeenCalled();
  });

  it('should return transactions by userId', async () => {
    const mockData = [{ id: '1', userId: 'user1' }] as Transaction[];
    mockRepository.find.mockResolvedValue(mockData);

    const result = await service.findAllByUserId('user1');
    expect(result).toEqual(mockData);
    expect(mockRepository.find).toHaveBeenCalledWith({ where: { userId: 'user1' } });
  });

  it('should create a transaction', async () => {
    const transaction = {
      id: '1',
      amount: 100,
      userId: 'user1',
      transactionDate: Date.now(),
      transactionType: { id: 'type1' },
    } as Transaction;

    mockRepository.save.mockResolvedValue(transaction);

    const result = await service.createTransaction(transaction);
    expect(result).toEqual(transaction);
    expect(mockRepository.save).toHaveBeenCalledWith(transaction);
  });

  it('should return transactions for the last N months', async () => {
    const userId = 'user1';
    const numberOfMonths = 3;
    const timeUnit = 'months';
    const mockData = [{ id: '1' }] as Transaction[];

    mockRepository.find.mockResolvedValue(mockData);

    const result = await service.findTransactionsForTimePeriod(userId, numberOfMonths, timeUnit);

    expect(result).toEqual(mockData);
    expect(mockRepository.find).toHaveBeenCalledWith({
      where: {
        userId,
        transactionDate: MoreThanOrEqual(expect.any(Number)),
      },
    });
  });

  it('should create a transaction manually', async () => {
    const dto: CsvUploadItemDto = {
      amount: 100,
      description: 'Test',
      transactionDate: Date.now(),
      transactionTypeId: 'type1',
    };

    const saved = {
      id: '1',
      userId: 'user1',
      amount: dto.amount,
      description: dto.description,
      transactionDate: dto.transactionDate,
      transactionType: { id: 'type1' },
    } as Transaction;

    mockRepository.save.mockResolvedValue(saved);

    const result = await service.createTransactionManually('user1', dto);
    expect(result).toEqual(saved);
    expect(mockRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user1',
        amount: 100,
        description: 'Test',
        transactionDate: dto.transactionDate,
        transactionType: { id: 'type1' },
      }),
    );
  });

  it('should return transactions above given amount', async () => {
    const userId = 'user1';
    const amount = 200;
    const mockData = [{ id: '1', amount: 300 }] as Transaction[];

    mockRepository.find.mockResolvedValue(mockData);

    const result = await service.findTransactionsAboveAmount(userId, amount);
    expect(result).toEqual(mockData);
    expect(mockRepository.find).toHaveBeenCalledWith({
      where: {
        userId,
        amount: MoreThanOrEqual(amount),
      },
    });
  });

  it('should return transactions under the given amount', async () => {
    const userId = 'user1';
    const amount = 500;
    const mockData = [{ id: '1', amount: 300 }] as Transaction[];

    mockRepository.find.mockResolvedValue(mockData);
    const result = await service.findTransactionsUnderAmount(userId, amount);
    expect(result).toEqual(mockData);
    expect(mockRepository.find).toHaveBeenCalledWith({
      where: {
        userId,
        amount: LessThanOrEqual(amount),
      },
    });
  });

  it('should return transactions filtered by transactionTypeId', async () => {
    const userId = 'user1';
    const transactionTypeId = 'type1';

    const mockData = [
      {
        id: '1',
        userId,
        transactionType: { id: transactionTypeId },
      },
    ] as Transaction[];

    mockRepository.find.mockResolvedValue(mockData);

    const result = await service.findTransactionsByTransactionType(userId, transactionTypeId);

    expect(result).toEqual(mockData);
    expect(mockRepository.find).toHaveBeenCalledWith({
      where: {
        userId,
        transactionType: { id: transactionTypeId },
      },
      relations: ['transactionType'],
    });
  });

  it('should find the right transactions based on keywords in their description', async () => {
    const userId = 'user1';
    const keyword = 'test';

    const mockData = [
      {
        id: '1',
        userId,
        description: 'Test case number one',
      },
      {
        id: '2',
        userId,
        description: 'another testcase',
      },
    ] as Transaction[];

    mockRepository.find.mockResolvedValue(mockData);

    const result = await service.findTransactionsByKeywordInDescription(userId, keyword);

    expect(result).toEqual(mockData);
    expect(mockRepository.find).toHaveBeenCalledWith({
      where: {
        userId,
        description: ILike(`%${keyword}%`),
      },
    });
  });
  it('should get the transactions between two timestamps', async () => {
    const userId = 'user1';
    const from = 1700000000000;
    const to = 1705000000000;
    const mockData = [
      {
        id: '1',
        userId,
        transactionDate: 1701000000000,
      },
    ] as Transaction[];

    mockRepository.find.mockResolvedValue(mockData);

    const result = await service.findTransactionsBetweenDates(userId, from, to);

    expect(result).toEqual(mockData);
    expect(mockRepository.find).toHaveBeenCalledWith({
      where: {
        userId,
        transactionDate: expect.any(Object),
      },
    });
  });

  it('should return transactions by custom query', async () => {
    const mockData = [{ id: '1', userId: 'user1', transactionTypeId: 'typeId' }] as Transaction[];

    mockQueryBuilder.getMany.mockResolvedValue(mockData);

    const result = await service.findTransactionWithFilters({ userId: 'user1', transactionTypeId: 'typeId' });

    expect(result).toEqual(mockData);
    expect(mockRepository.createQueryBuilder).toHaveBeenCalledWith('transaction');
    expect(mockQueryBuilder.where).toHaveBeenCalledWith('transaction.userId = :userId', { userId: 'user1' });
    expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('transaction.transactionTypeId = :transactionTypeId', { transactionTypeId: 'typeId' });
    expect(mockQueryBuilder.getMany).toHaveBeenCalled();
  });

  it('should return correct income and expenses aggregation', async () => {
    const mockIncome = '1500.00';
    const mockExpense = '750.00';

    const mockGetRawOne = jest.fn().mockResolvedValue({
      income: mockIncome,
      expense: mockExpense,
    });

    const mockQueryBuilder: any = {
      select: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getRawOne: mockGetRawOne,
    };

    (mockRepository as any).createQueryBuilder = jest.fn().mockReturnValue(mockQueryBuilder);

    const result = await service.getIncomeAndExpenses('user1');

    expect(result).toEqual({
      income: parseFloat(mockIncome),
      expense: parseFloat(mockExpense),
    });

    expect(mockRepository.createQueryBuilder).toHaveBeenCalledWith('transaction');
    expect(mockQueryBuilder.select).toHaveBeenCalledWith([
      `SUM(CASE WHEN transaction.amount > 0 THEN transaction.amount ELSE 0 END) AS income`,
      `SUM(CASE WHEN transaction.amount < 0 THEN -transaction.amount ELSE 0 END) AS expense`,
    ]);
    expect(mockQueryBuilder.where).toHaveBeenCalledWith('transaction.userId = :userId', { userId: 'user1' });
    expect(mockGetRawOne).toHaveBeenCalled();
  });

  it('should should delete a transaction', () => {
    const transactionId = '1';
    mockRepository.delete = jest.fn().mockResolvedValue({ affected: 1 });

    service.deleteTransaction(transactionId).then(() => {
      expect(mockRepository.delete).toHaveBeenCalledWith(transactionId);
    });
  });

  it('should edit a transaction', async () => {
    const transactionId = '1';
    const userId = 'user1';
    const updatedTransaction = {
      id: transactionId,
      userId,
      amount: 200,
      description: 'Updated transaction',
      transactionDate: Date.now(),
      transactionType: { id: 'type1' },
    } as Transaction;

    mockRepository.findOne.mockResolvedValue(updatedTransaction);
    mockRepository.save.mockResolvedValue(updatedTransaction);

    const result = await service.editTransaction(userId, transactionId, updatedTransaction);
    expect(result).toEqual(expect.objectContaining(updatedTransaction));
    expect(mockRepository.save).toHaveBeenCalledWith(updatedTransaction);
  });

  it('should return CSV string for transactions of a user', async () => {
    const userId = 'user1';
    const mockTransactions = [
      {
        description: 'Lunch',
        amount: 12.5,
        transactionDate: 1700000000000, // Beispiel: Timestamp
        transactionType: { name: 'Food' },
      },
      {
        description: 'Salary',
        amount: 3000,
        transactionDate: 1700000000000,
        transactionType: { name: 'Income' },
      },
    ];

    mockRepository.find.mockResolvedValue(mockTransactions);

    const csv = await service.exportTransactionsToCsvString(userId);

    expect(csv).toContain('Description,Amount,Transaction Date,Transaction Type');
    expect(csv).toContain('Lunch,12.5,');
    expect(csv).toContain('Salary,3000,');
    expect(mockRepository.find).toHaveBeenCalledWith({
      where: { userId },
      relations: ['transactionType'],
    });
  });
});
