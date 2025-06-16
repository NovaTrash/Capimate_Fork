import { Test, TestingModule } from '@nestjs/testing';
import { RecommendationService } from './recommendation.service';
import { TransactionService } from '../../transaction/transaction.service';

describe('RecommendationService', () => {
  let service: RecommendationService;
  let transactionService: TransactionService;

  const mockTransactionService = {
    findAllByUserId: jest.fn().mockResolvedValue([
      {
        id: '1',
        userId: 'user1',
        amount: -1000,
        transactionDate: new Date(),
        transactionType: {
          id: '1',
          name: 'rent'
        },
      },
      {
        id: '2',
        userId: 'user1',
        amount: 500,
        transactionDate: new Date(),
        transactionType: {
          id: '2',
          name: 'wages'
        },
      }
    ]),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RecommendationService,
        {
          provide: TransactionService,
          useValue: mockTransactionService,
        },
      ],
    }).compile();

    service = module.get<RecommendationService>(RecommendationService);
    transactionService = module.get<TransactionService>(TransactionService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should not return is zero message because income is not zero', async () => {
    const result = await service.getRecommendation('user1');
    expect(result).toBeDefined();
    expect(mockTransactionService.findAllByUserId).toHaveBeenCalledWith('user1');
  });

  it('should return message that fixed expanses are ok', async () => {

    const result = await service.getRecommendation('user1');
    expect(result).toBe('Ihre Fixkosten sind zu hoch. Überlegen Sie, ob Sie hier Einsparungen vornehmen können.  ');
    expect(mockTransactionService.findAllByUserId).toHaveBeenCalledWith('user1');
  });
});
