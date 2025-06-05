import { Test, TestingModule } from '@nestjs/testing';
import { CsvuploadController } from './csvupload.controller';
import { CsvuploadService } from './csvupload.service';
import { CsvUploadItemDto } from './dto/upload-csv.dto';
import { AccessTokenHelperService } from '../accesstokenhelper/access-token-helper.service';

describe('CsvuploadController', () => {
  let controller: CsvuploadController;
  let mockCsvuploadService: { saveData: jest.Mock };
  let mockAccessHelper: { extractUserIdFromToken: jest.Mock };

  beforeEach(async () => {
    mockCsvuploadService = {
      saveData: jest.fn(),
    };

    mockAccessHelper = {
      extractUserIdFromToken: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CsvuploadController],
      providers: [
        {
          provide: CsvuploadService,
          useValue: mockCsvuploadService,
        },
        {
          provide: AccessTokenHelperService,
          useValue: mockAccessHelper,
        },
      ],
    }).compile();

    controller = module.get<CsvuploadController>(CsvuploadController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call saveData and return row count', async () => {
    const accessToken = 'Bearer fake.token.here';
    const userId = 'mock-user-id';
    const csvData: CsvUploadItemDto[] = [
      {
        amount: 10,
        transactionDate: Date.now(),
        description: 'Test 1',
      },
      {
        amount: 20,
        transactionDate: Date.now(),
        description: 'Test 2',
      },
    ];

    mockAccessHelper.extractUserIdFromToken.mockResolvedValue(userId);

    const result = await controller.importCSV(accessToken, csvData);

    expect(mockCsvuploadService.saveData).toHaveBeenCalledWith(userId, csvData);
    expect(result).toEqual({ rows: 2 });
  });
});
