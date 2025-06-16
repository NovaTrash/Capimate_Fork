import { Test, TestingModule } from '@nestjs/testing';
import { RecommendationService } from './recommendation.service';
import { TransactionService } from '../../transaction/transaction.service';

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
  });

  it('should not return is zero message because income is not zero', async () => {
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
    expect(result).toBe('Ihre Fixkosten sind im Rahmen. Achten Sie darauf, dass sie nicht zu hoch werden.  ');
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
    expect(result).toBe(' Ihre Freizeit-Ausgaben sind im Rahmen. Achten Sie darauf, dass sie nicht zu hoch werden. ');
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
    expect(result).toBe('  Ihre Investitionen sind im Rahmen. Achten Sie darauf, dass sie nicht zu hoch werden.');
    expect(mockTransactionService.findAllByUserId).toHaveBeenCalledWith('user1');
  });
});
