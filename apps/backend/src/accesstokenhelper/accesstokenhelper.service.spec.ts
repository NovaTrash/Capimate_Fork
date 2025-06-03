import { Test, TestingModule } from '@nestjs/testing';
import { AccestokenhelperService } from './accesstokenhelper.service';

describe('AccestokenhelperService', () => {
  let service: AccestokenhelperService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AccestokenhelperService],
    }).compile();

    service = module.get<AccestokenhelperService>(AccestokenhelperService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
