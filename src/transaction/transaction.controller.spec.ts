import { Test, TestingModule } from '@nestjs/testing';
import { TransactionController } from './transaction.controller';
import { TransactionService } from './transaction.service';
import { Transaction } from './entities/transaction.entity';
import * as jwt from 'jsonwebtoken';
import { CsvUploadItemDto } from '../csvupload/dto/upload-csv.dto';

describe('TransactionController', () => {
  let controller: TransactionController;
  let transactionService: TransactionService;

  const mockedTransactions: Transaction[] = [
    {
      id: '1',
      userId: '1',
      amount: 100,
      transactionDate: new Date().getTime(),
      description: 'Test transaction',
      transactionTypeId: '1',
    },
    {
      id: '2',
      userId: '2',
      amount: 200,
      transactionDate: new Date().getTime(),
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
              .mockImplementation((transaction: Transaction) =>
                Promise.resolve(transaction),
              ),
            findTransactionsForMonths: jest
              .fn()
              .mockResolvedValue(mockedTransactions),
            createTransactionManually: jest
              .fn()
              .mockImplementation((userId: string, dto: CsvUploadItemDto) => {
                const newTransaction = new Transaction();
                newTransaction.id = 'mockId';
                newTransaction.userId = userId;
                newTransaction.amount = dto.amount;
                newTransaction.description = dto.description;
                newTransaction.transactionDate = dto.transactionDate;
                newTransaction.transactionTypeId =
                  dto.transactionTypes?.[0] ?? '';

                return Promise.resolve(newTransaction);
              }),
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

    expect(jwt.verify).toHaveBeenCalled();
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(transactionService.findAllByUserId).toHaveBeenCalledWith('123');
    expect(result).toEqual(mockedTransactions);
  });

  it('should find transactions for a given number of months', async () => {
    const mockAccessToken = 'mockAccessToken';
    const mockNumberOfMonths = 3;

    jest.spyOn(jwt, 'verify').mockImplementation(
      () =>
        ({
          sub: '123',
          email: 'test@example.com',
          iat: 0,
          exp: 0,
        }) as jwt.JwtPayload,
    );

    const result = await controller.findTransactionsForMonths(
      mockAccessToken,
      mockNumberOfMonths,
    );

    expect(jwt.verify).toHaveBeenCalled();
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(transactionService.findTransactionsForMonths).toHaveBeenCalledWith(
      '123',
      mockNumberOfMonths,
    );
    expect(result).toEqual(mockedTransactions);
  });

  it('should create a transaction', async () => {
    const mockAccessToken = 'mockAccessToken';

    const mockUploadDto: CsvUploadItemDto = {
      amount: 300,
      description: 'New transaction',
      transactionDate: new Date().getTime(),
      transactionTypes: ['3'],
    };

    jest.spyOn(jwt, 'verify').mockImplementation(
      () =>
        ({
          sub: '123',
          email: 'test@example.com',
          iat: 0,
          exp: 0,
        }) as jwt.JwtPayload,
    );

    const result = await controller.uploadTransaction(
      mockAccessToken,
      mockUploadDto,
    );

    expect(result).toMatchObject({
      userId: '123',
      amount: 300,
      description: 'New transaction',
      transactionDate: mockUploadDto.transactionDate,
      transactionTypeId: '3',
    });
  });
});
