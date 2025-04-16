import { Test, TestingModule } from '@nestjs/testing';
import { TransactionController } from './transaction.controller';
import { TransactionService } from './transaction.service';
import { Transaction } from './entities/transaction.entity';

describe('TransactionController', () => {
  let controller: TransactionController;

  const mockedTransactions: Transaction[] = [
    {
      id: '1',
      userId: '1',
      amount: 100,
      transactionTypes: [],
      transactionDate: new Date(),
      description: 'Test transaction',
    },
    {
      id: '2',
      userId: '2',
      amount: 200,
      transactionTypes: [],
      transactionDate: new Date(),
      description: 'Test transaction',
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionController],
      providers: [
        {
          provide: TransactionService,
          useValue: {
            findAll: jest.fn().mockResolvedValue(mockedTransactions),
            findAllByUserId: jest
              .fn()
              .mockImplementation((userId: string) =>
                Promise.resolve(
                  mockedTransactions.find(
                    (transaction) => transaction.userId === userId,
                  ),
                ),
              ),
            createTransaction: jest
              .fn()
              .mockImplementation((trasnsaction: Transaction) =>
                Promise.resolve(trasnsaction),
              ),
          },
        },
      ],
    }).compile();

    controller = module.get<TransactionController>(TransactionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return all transactions', async () => {
    const result = await controller.findAllTransactions();
    expect(result).toEqual(mockedTransactions);
  });

  it('should return transactions by userId', async () => {
    const userId = '1';
    const result = await controller.findTransactionsByUserId(userId);
    expect(result).toEqual(mockedTransactions[0]);
  });

  it('should create a transaction', async () => {
    const transaction: Transaction = {
      id: '3',
      userId: '3',
      amount: 300,
      transactionTypes: [],
      transactionDate: new Date(),
      description: 'New transaction',
    };

    const result = await controller.createTransaction(transaction);
    expect(result).toEqual(transaction);
  });
});
