import { Test, TestingModule } from '@nestjs/testing';
import { CsvuploadService } from './csvupload.service';
import { TransactionService } from '../transaction/transaction.service';
import { CsvUploadItemDto } from './dto/upload-csv.dto';

describe('CsvuploadService', () => {
  let service: CsvuploadService;
  let transactionService: TransactionService;

  const mockTransactionService = {
    createTransaction: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CsvuploadService,
        {
          provide: TransactionService,
          useValue: mockTransactionService,
        },
      ],
    }).compile();

    service = module.get<CsvuploadService>(CsvuploadService);
    transactionService = module.get<TransactionService>(TransactionService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should call createTransaction for each entry in data', () => {
    const sampleData: CsvUploadItemDto[] = [
      {
        userId: 'user1',
        amount: 100,
        description: 'Test Transaction 1',
        transactionDate: '2024-01-01',
        transactionTypes: ['type1', 'type2'],
      },
      {
        userId: 'user2',
        amount: 200,
        description: 'Test Transaction 2',
        transactionDate: '2024-02-01',
        transactionTypes: ['type3'],
      },
    ];

    service.saveData(sampleData);

    expect(transactionService.createTransaction).toHaveBeenCalledTimes(2);
    expect(transactionService.createTransaction).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user1',
        amount: 100,
        description: 'Test Transaction 1',
        transactionDate: new Date('2024-01-01'),
      }),
    );
    expect(transactionService.createTransaction).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user2',
        amount: 200,
        description: 'Test Transaction 2',
        transactionDate: new Date('2024-02-01'),
      }),
    );
  });
});
