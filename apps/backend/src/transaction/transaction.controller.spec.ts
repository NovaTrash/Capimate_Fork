import { Test, TestingModule } from '@nestjs/testing';
import { TransactionController } from './transaction.controller';
import { TransactionService } from './transaction.service';
import { Transaction } from './entities/transaction.entity';
import { TransactionType } from './entities/transaction-type.entity';
import * as jwt from 'jsonwebtoken';
import { CsvUploadItemDto } from '../csvupload/dto/upload-csv.dto';
import { plainToInstance } from 'class-transformer';
import { TransactionDto } from './dto/transaction.dto';
import { AccessTokenHelperService } from '../accesstokenhelper/access-token-helper.service';
import { Response } from 'express';

describe('TransactionController', () => {
  let controller: TransactionController;
  let transactionService: TransactionService;
  let accessTokenHelperService: AccessTokenHelperService;

  const mockedTransactions: Transaction[] = [
    {
      id: '1',
      userId: '1',
      amount: 100,
      transactionDate: new Date().getTime(),
      description: 'Test transaction',
      transactionType: { id: '1', name: 'Food' } as TransactionType,
      transactionTypeId: '1',
    },
    {
      id: '2',
      userId: '2',
      amount: 200,
      transactionDate: new Date().getTime(),
      description: 'Test transaction',
      transactionType: { id: '2', name: 'Transport' } as TransactionType,
      transactionTypeId: '2',
    },
  ];

  const mockingAccessTokenHelperService = {
    extractUserIdFromToken: jest.fn().mockResolvedValue('1'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionController],
      providers: [
        {
          provide: TransactionService,
          useValue: {
            findAllByUserId: jest.fn().mockResolvedValue(mockedTransactions),
            createTransaction: jest.fn().mockImplementation((transaction: Transaction) => Promise.resolve(transaction)),
            findTransactionsForTimePeriod: jest.fn().mockResolvedValue(mockedTransactions),
            deleteTransaction: jest.fn(),
            editTransaction: jest.fn().mockResolvedValue(mockedTransactions[0]),
            createTransactionManually: jest.fn().mockImplementation((userId: string, dto: CsvUploadItemDto) => {
              const newTransaction = new Transaction();
              newTransaction.id = 'mockId';
              newTransaction.userId = userId;
              newTransaction.amount = dto.amount;
              newTransaction.description = dto.description;
              newTransaction.transactionDate = dto.transactionDate;
              newTransaction.transactionType = { id: dto.transactionTypeId ?? '1' } as TransactionType;

              return Promise.resolve(newTransaction);
            }),
            exportTransactionsToCsvString: jest.fn(),
          },
        },
        {
          provide: AccessTokenHelperService,
          useValue: mockingAccessTokenHelperService,
        },
      ],
    }).compile();

    controller = module.get<TransactionController>(TransactionController);
    transactionService = module.get<TransactionService>(TransactionService);
    accessTokenHelperService = module.get<AccessTokenHelperService>(AccessTokenHelperService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should find transactions by access token', async () => {
    const result = await controller.findTransactionsByAccessToken('Bearer token');

    expect(transactionService.findAllByUserId).toHaveBeenCalledWith('1');
    expect(result).toEqual(mockedTransactions);
  });

  it('should find transactions for a given number of months', async () => {
    const mockAccessToken = 'mockAccessToken';
    const mockNumberOfMonths = 3;
    const mockTimeUnit = 'months';

    const result = await controller.getTransactionsForTimePeriod(mockAccessToken, mockNumberOfMonths, mockTimeUnit);

    expect(transactionService.findTransactionsForTimePeriod).toHaveBeenCalledWith('1', mockNumberOfMonths, mockTimeUnit);
    expect(result).toEqual(mockedTransactions);
  });

  it('should create a transaction', async () => {
    const mockAccessToken = 'mockAccessToken';

    const mockUploadDto: CsvUploadItemDto = {
      amount: 300,
      description: 'New transaction',
      transactionDate: new Date().getTime(),
      transactionTypeId: '3',
    };

    const result = await controller.uploadTransaction(mockAccessToken, mockUploadDto);

    expect(result).toMatchObject({
      userId: '1',
      amount: 300,
      description: 'New transaction',
      transactionDate: mockUploadDto.transactionDate,
      transactionType: { id: '3' },
    });
  });

  it('should find transactions by transactionTypeId and access token', async () => {
    const mockAccessToken = 'mockAccessToken';
    const transactionTypeId = '1';
    const userId = '1';

    const filteredTransactions = mockedTransactions.filter((t) => t.userId === userId && t.transactionTypeId === transactionTypeId);

    jest.spyOn(jwt, 'verify').mockImplementation(() => {
      return {
        sub: userId,
        email: 'test@example.com',
        iat: 0,
        exp: 0,
      } as jwt.JwtPayload;
    });

    // mir ist bewusst, dass das keyword 'any' schlechter stil ist, jedoch spielt es hier bei den tests keine rolle
    (transactionService as any).findTransactionsByTransactionType = jest.fn().mockResolvedValue(filteredTransactions);

    const result = await controller.findTransactionsByTransactionId(mockAccessToken, transactionTypeId);

    expect(transactionService.findTransactionsByTransactionType).toHaveBeenCalledWith(userId, transactionTypeId);
    expect(result).toEqual(filteredTransactions);
  });

  it('should find transactions by keyword in description and access token', async () => {
    const mockAccessToken = 'mockAccessToken';
    const keyword = 'Test';
    const userId = '1';

    const matchingTransactions = [
      {
        id: '1',
        userId,
        description: 'Test Transaction',
        amount: 150,
        transactionDate: Date.now(),
        transactionType: { id: '1', name: 'Food' },
      },
    ] as Transaction[];

    (transactionService as any).findTransactionsByKeywordInDescription = jest.fn().mockResolvedValue(matchingTransactions);

    const result = await controller.findTransactionByKeywordInDescription(mockAccessToken, keyword);

    expect(transactionService.findTransactionsByKeywordInDescription).toHaveBeenCalledWith(userId, keyword);
    expect(result).toEqual(plainToInstance(TransactionDto, matchingTransactions));
  });

  it('should find transactions between two timestamps and access token', async () => {
    const mockAccessToken = 'mockAccessToken';
    const fromTimestamp = 1700000000000;
    const toTimestamp = 1705000000000;
    const userId = '1';

    const mockData: Transaction[] = [
      {
        id: '1',
        userId,
        amount: 100,
        transactionDate: 1701000000000,
        description: 'within range',
        transactionType: { id: '1', name: 'Food' },
        transactionTypeId: '1',
      },
    ];

    jest.spyOn(jwt, 'verify').mockImplementation(() => {
      return {
        sub: userId,
        email: 'test@example.com',
        iat: 0,
        exp: 0,
      } as jwt.JwtPayload;
    });

    (transactionService as any).findTransactionsBetweenDates = jest.fn().mockResolvedValue(mockData);

    const result = await controller.findTransactionBetweenDates(mockAccessToken, fromTimestamp, toTimestamp);

    expect(transactionService.findTransactionsBetweenDates).toHaveBeenCalledWith(userId, fromTimestamp, toTimestamp);
    expect(result).toEqual(plainToInstance(TransactionDto, mockData));
  });

  it('should return transactions by custom Querys', async () => {
    const mockAccessToken = 'mockAccessToken';
    const userId = '1';
    const amount = 200;
    const transactionDate = 1701000000000;
    const transactionTypeId = '1';
    const description = 'Gaming Stuhl';

    const mockData: Transaction[] = [
      {
        id: '1',
        userId,
        amount: 200,
        transactionDate: 1701000000000,
        description: 'within range',
        transactionType: { id: '1', name: 'Food' },
        transactionTypeId: '1',
      },
    ];

    (transactionService as any).findTransactionWithFilters = jest.fn().mockResolvedValue(mockData);

    const result = await controller.findTransactionWithFilters(mockAccessToken, amount, transactionDate, transactionTypeId, description);

    expect(transactionService.findTransactionWithFilters).toHaveBeenCalledWith({ userId, amount, transactionDate, transactionTypeId, description });
    expect(result).toEqual(plainToInstance(TransactionDto, mockData));
  });

  it('should delete a transaction', async () => {
    const transactionId = '1';

    await controller.deleteTransaction('Bearer mocktoken', transactionId);
    expect(transactionService.findAllByUserId).toHaveBeenCalled();
    expect(transactionService.deleteTransaction).toHaveBeenCalledWith(transactionId);
  });

  it('should edit a transaction', async () => {
    const transactionId = '123';
    const body = {
      amount: 500,
      description: 'Updated transaction',
      transactionDate: new Date().getTime(),
      transactionTypeId: '2',
    };

    const result = await controller.editTransaction('Bearer mocktoken', transactionId, body as TransactionDto);
    expect(result).toEqual(expect.anything());
    expect(transactionService.editTransaction).toHaveBeenCalledWith('1', transactionId, body as TransactionDto);
  });

  it('should export transactions as CSV and send response', async () => {
    const mockAccessToken = 'Bearer mockAccessToken';
    const mockUserId = '1';
    const mockCsvString = 'ID,Amount,Description,Transaction Date,Transaction Type\n1,100,Test,2025-06-12T12:00:00.000Z,Food';
    const fromTimeStamp = 1700000000000;
    const toTimeStamp = 1700000000001;

    jest.spyOn(accessTokenHelperService, 'extractUserIdFromToken').mockResolvedValue(mockUserId);
    jest.spyOn(transactionService, 'exportTransactionsToCsvString').mockResolvedValue(mockCsvString);

    const res = {
      setHeader: jest.fn(),
      send: jest.fn(),
      status: jest.fn().mockReturnThis(),
    } as unknown as Response;

    await controller.exportTransactionsAsCSV(mockAccessToken, res, fromTimeStamp, toTimeStamp);

    expect(accessTokenHelperService.extractUserIdFromToken).toHaveBeenCalledWith(mockAccessToken);
    expect(transactionService.exportTransactionsToCsvString).toHaveBeenCalledWith(mockUserId, fromTimeStamp, toTimeStamp);
    expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'text/csv');
    expect(res.setHeader).toHaveBeenCalledWith(expect.stringContaining('Content-Disposition'), expect.any(String));
    expect(res.send).toHaveBeenCalledWith(mockCsvString);
  });

  it('should handle errors and respond with 500 status', async () => {
    const mockAccessToken = 'Bearer mockAccessToken';
    const mockUserId = '1';
    const error = new Error('some error');
    const fromTimeStamp = 1700000000000;
    const toTimeStamp = 1700000000001;

    jest.spyOn(accessTokenHelperService, 'extractUserIdFromToken').mockResolvedValue(mockUserId);
    jest.spyOn(transactionService, 'exportTransactionsToCsvString').mockRejectedValue(error);

    const res = {
      setHeader: jest.fn(),
      send: jest.fn(),
      status: jest.fn().mockReturnThis(),
    } as unknown as Response;

    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    await controller.exportTransactionsAsCSV(mockAccessToken, res, fromTimeStamp, toTimeStamp);

    expect(accessTokenHelperService.extractUserIdFromToken).toHaveBeenCalledWith(mockAccessToken);
    expect(transactionService.exportTransactionsToCsvString).toHaveBeenCalledWith(mockUserId, fromTimeStamp, toTimeStamp);
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error exporting transactions to CSV:', error);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send).toHaveBeenCalledWith('Failed to export transactions');

    consoleErrorSpy.mockRestore();
  });
});
