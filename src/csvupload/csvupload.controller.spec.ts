import { Test, TestingModule } from '@nestjs/testing';
import { CsvuploadController } from './csvupload.controller';

describe('CsvuploadController', () => {
  let controller: CsvuploadController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CsvuploadController],
    }).compile();

    controller = module.get<CsvuploadController>(CsvuploadController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
