import { Test, TestingModule } from '@nestjs/testing';
import { TransactionController } from './transaction.controller';
import { TransactionService } from './transaction.service';
import { Transaction } from './entities/transaction.entity';
import * as jwt from 'jsonwebtoken';

describe('TransactionController', () => {
  let controller: TransactionController;
  let transactionService: TransactionService;

  const mockedTransactions: Transaction[] = [
    {
      id: '1',
      userId: '1',
      amount: 100,
      transactionDate: new Date().getUTCDate(),
      description: 'Test transaction',
      transactionTypeId: '1',
    },
    {
      id: '2',
      userId: '2',
      amount: 200,
      transactionDate: new Date().getUTCDate(),
      description: 'Test transaction',
      transactionTypeId: '2',
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionController],
      providers: [
        {
          provide: TransactionService,
          useValue: {
            findAllByUserId: jest.fn().mockResolvedValue(mockedTransactions),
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
    transactionService = module.get<TransactionService>(TransactionService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should find transactions by access token', async () => {
    const mockAccessToken = 'mockAccessToken';

    jest.spyOn(jwt, 'verify').mockImplementation(() => {
      return {
        sub: '123',
        email: 'test@example.com',
        iat: 0,
        exp: 0,
      } as jwt.JwtPayload;
    });

    const result =
      await controller.findTransactionsByAccessToken(mockAccessToken);

    expect(jwt.verify).toHaveBeenCalledWith(mockAccessToken, 'access_secret');
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(transactionService.findAllByUserId).toHaveBeenCalledWith('123');
    expect(result).toEqual(mockedTransactions);
  });

  it('should create a transaction', async () => {
    const transaction: Transaction = {
      id: '3',
      userId: '3',
      amount: 300,
      transactionDate: new Date().getUTCDate(),
      description: 'New transaction',
      transactionTypeId: '3',
    };

    const result = await controller.createTransaction(transaction);
    expect(result).toEqual(transaction);
  });
});
