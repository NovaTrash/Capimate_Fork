import { Test, TestingModule } from '@nestjs/testing';
import { CsvuploadService } from './csvupload.service';
import { TransactionService } from '../transaction/transaction.service';
import { CsvUploadItemDto } from './dto/upload-csv.dto';

describe('CsvuploadService', () => {
  let service: CsvuploadService;
  let transactionService: TransactionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CsvuploadService,
        {
          provide: TransactionService,
          useValue: {
            createTransaction: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get<CsvuploadService>(CsvuploadService);
    transactionService = module.get<TransactionService>(TransactionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should call createTransaction for each CSV item', () => {
    const userId = 'test-user-id';
    const csvData: CsvUploadItemDto[] = [
      {
        amount: 10.5,
        transactionDate: '2024-12-01',
        description: 'Test 1',
      },
      {
        amount: 20,
        transactionDate: '2024-12-02',
        description: 'Test 2',
      },
    ];

    service.saveData(userId, csvData);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(transactionService.createTransaction).toHaveBeenCalledTimes(2);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(transactionService.createTransaction).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'test-user-id',
        amount: 10.5,
        description: 'Test 1',
        transactionDate: new Date('2024-12-01'),
      }),
    );
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(transactionService.createTransaction).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'test-user-id',
        amount: 20,
        description: 'Test 2',
        transactionDate: new Date('2024-12-02'),
      }),
    );
  });
});
