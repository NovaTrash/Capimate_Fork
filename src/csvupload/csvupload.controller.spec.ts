import { Test, TestingModule } from '@nestjs/testing';
import { CsvuploadController } from './csvupload.controller';
import { CsvuploadService } from './csvupload.service';
import * as tokenHelper from '../helper/accesstokenhelper';
import { CsvUploadItemDto } from './dto/upload-csv.dto';

describe('CsvuploadController', () => {
  let controller: CsvuploadController;
  let mockCsvuploadService: { saveData: jest.Mock };

  beforeEach(async () => {
    mockCsvuploadService = {
      saveData: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CsvuploadController],
      providers: [
        {
          provide: CsvuploadService,
          useValue: mockCsvuploadService,
        },
      ],
    }).compile();

    controller = module.get<CsvuploadController>(CsvuploadController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call saveData and return row count', () => {
    const accessToken = 'Bearer fake.token.here';
    const userId = 'mock-user-id';
    const csvData: CsvUploadItemDto[] = [
      {
        amount: 10,
        transactionDate: new Date().getTime(),
        description: 'Test 1',
      },
      {
        amount: 20,
        transactionDate: new Date().getTime(),
        description: 'Test 2',
      },
    ];

    jest.spyOn(tokenHelper, 'extractUserIdFromToken').mockReturnValue(userId);

    const result = controller.importCSV(accessToken, csvData);

    expect(mockCsvuploadService.saveData).toHaveBeenCalledWith(userId, csvData);
    expect(result).toEqual({ rows: 2 });
  });
});
