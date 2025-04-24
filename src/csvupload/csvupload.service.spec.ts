import { Test, TestingModule } from '@nestjs/testing';
import { CsvuploadService } from './csvupload.service';
import { TransactionService } from '../transaction/transaction.service';

describe('CsvuploadService', () => {
  let service: CsvuploadService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CsvuploadService,
        {
          provide: TransactionService,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<CsvuploadService>(CsvuploadService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
