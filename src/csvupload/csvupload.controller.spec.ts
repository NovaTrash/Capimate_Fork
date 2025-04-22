import { Test, TestingModule } from '@nestjs/testing';
import { CsvuploadController } from './csvupload.controller';
import { CsvuploadService } from './csvupload.service';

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

  it('should return number of rows', () => {
    const testData = [{ foo: 'bar' }, { baz: 'qux' }];
    
    const result = controller.importCSV(testData as any);

    expect(mockCsvuploadService.saveData).toHaveBeenCalledWith(testData);
    expect(result).toEqual({ rows: 2 });
  });
});