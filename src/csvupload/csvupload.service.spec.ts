import { Test, TestingModule } from '@nestjs/testing';
import { CsvuploadService } from './csvupload.service';

describe('CsvuploadService', () => {
  let service: CsvuploadService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CsvuploadService],
    }).compile();

    service = module.get<CsvuploadService>(CsvuploadService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
