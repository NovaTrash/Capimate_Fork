import { Test, TestingModule } from '@nestjs/testing';
import { RecommendationService } from './recommendation.service';
import { TransactionService } from '../../transaction/transaction.service';
import { RECOMMENDATION_MESSAGES } from './recommendation.constants';


describe('RecommendationService', () => {
  let service: RecommendationService;
  let transactionService: TransactionService;

  const mockTransactionService = {
    findAllByUserId: jest.fn(),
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
    expect(transactionService).toBeDefined();
  });

  it('should return is zero message', async () => {
    mockTransactionService.findAllByUserId.mockResolvedValue([
      {
        id: '2',
        userId: 'user1',
        amount: 0,
        transactionDate: new Date(),
        transactionType: {
          id: '2',
          name: 'wages',
        },
      },
    ]);

    const result = await service.getRecommendation('user1');
    expect(result).toBe('Keine Einnahmen erfasst – bitte fügen Sie Ihre Einnahmen hinzu, um eine Empfehlung zu erhalten.');
    expect(mockTransactionService.findAllByUserId).toHaveBeenCalledWith('user1');
  });

  it('should return message that fixed expanses are ok', async () => {
    mockTransactionService.findAllByUserId.mockResolvedValue([
      {
        id: '1',
        userId: 'user1',
        amount: -50,
        transactionDate: new Date(),
        transactionType: {
          id: '1',
          name: 'rent',
        },
      },
      {
        id: '2',
        userId: 'user1',
        amount: 1000,
        transactionDate: new Date(),
        transactionType: {
          id: '2',
          name: 'wages',
        },
      },
    ]);

    const result = await service.getRecommendation('user1');
    expect(result).toBe(RECOMMENDATION_MESSAGES.FIXED_EXPENSES_OK);
    expect(mockTransactionService.findAllByUserId).toHaveBeenCalledWith('user1');
  });

  it('should return message that free time expanses are ok', async () => {
    mockTransactionService.findAllByUserId.mockResolvedValue([
      {
        id: '1',
        userId: 'user1',
        amount: -50,
        transactionDate: new Date(),
        transactionType: {
          id: '1',
          name: 'entertainment',
        },
      },
      {
        id: '2',
        userId: 'user1',
        amount: 1000,
        transactionDate: new Date(),
        transactionType: {
          id: '2',
          name: 'wages',
        },
      },
    ]);

    const result = await service.getRecommendation('user1');
    expect(result).toBe(RECOMMENDATION_MESSAGES.FREE_TIME_EXPENSES_OK);
    expect(mockTransactionService.findAllByUserId).toHaveBeenCalledWith('user1');
  });

  it('should return message that free time expanses are ok', async () => {
    mockTransactionService.findAllByUserId.mockResolvedValue([
      {
        id: '1',
        userId: 'user1',
        amount: -200,
        transactionDate: new Date(),
        transactionType: {
          id: '1',
          name: 'investments',
        },
      },
      {
        id: '2',
        userId: 'user1',
        amount: 1000,
        transactionDate: new Date(),
        transactionType: {
          id: '2',
          name: 'wages',
        },
      },
    ]);

    const result = await service.getRecommendation('user1');
    expect(result).toBe(RECOMMENDATION_MESSAGES.INVESTMENTS_OK);
    expect(mockTransactionService.findAllByUserId).toHaveBeenCalledWith('user1');
  });
});
