import { Test, TestingModule } from '@nestjs/testing';
import { RecommendationService } from './recommendation.service';
import { TransactionService } from '../../transaction/transaction.service';

describe('RecommendationService', () => {
  let service: RecommendationService;
  let transactionService: TransactionService;

  const mockTransactionService = {
    getIncomeAndExpenses: jest.fn(),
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

  it('should return message when income is zero', async () => {
    mockTransactionService.getIncomeAndExpenses.mockResolvedValue({
      income: 0,
      expense: 500,
    });

    const result = await service.getRecommendation('user1');
    expect(result).toBe('Keine Einnahmen erfasst – bitte fügen Sie Ihre Einnahmen hinzu, um eine Empfehlung zu erhalten.');
    expect(mockTransactionService.getIncomeAndExpenses).toHaveBeenCalledWith('user1');
  });

  it('should return message when expenses are very high compared to income (ratio > 0.9)', async () => {
    mockTransactionService.getIncomeAndExpenses.mockResolvedValue({
      income: 1000,
      expense: 950,
    });

    const result = await service.getRecommendation('user1');
    expect(result).toBe('Ihre Ausgaben sind sehr hoch im Verhältnis zu Ihren Einnahmen. Prüfen Sie Möglichkeiten zum Sparen.');
    expect(mockTransactionService.getIncomeAndExpenses).toHaveBeenCalledWith('user1');
  });

  it('should return message when there is financial flexibility (ratio < 0.6)', async () => {
    mockTransactionService.getIncomeAndExpenses.mockResolvedValue({
      income: 1000,
      expense: 500,
    });

    const result = await service.getRecommendation('user1');
    expect(result).toBe('Sie haben finanziellen Spielraum. Erwägen Sie Rücklagen oder Investitionen.');
    expect(mockTransactionService.getIncomeAndExpenses).toHaveBeenCalledWith('user1');
  });

  it('should return balanced budget message when ratio is between 0.6 and 0.9', async () => {
    mockTransactionService.getIncomeAndExpenses.mockResolvedValue({
      income: 1000,
      expense: 700,
    });

    const result = await service.getRecommendation('user1');
    expect(result).toBe('Ihr Budget ist im gesunden Gleichgewicht. Weiter so!');
    expect(mockTransactionService.getIncomeAndExpenses).toHaveBeenCalledWith('user1');
  });
});
