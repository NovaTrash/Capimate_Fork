import { Test, TestingModule } from '@nestjs/testing';
import { BudgetController } from './budget.controller';
import { BudgetService } from './budget.service';
import { Budget } from './entities/budget.entity';
import { AccessTokenHelperService } from '../accesstokenhelper/access-token-helper.service';
import { extractUserIdFromToken } from 'src/helper/accesstokenhelper';

jest.mock('../helper/accesstokenhelper', () => ({
  extractUserIdFromToken: jest.fn(() => '1'),
}));

describe('BudgetController', () => {
  let controller: BudgetController;
  let service: BudgetService;
  let tokenService: AccessTokenHelperService;

  const mockedBudgets: Budget[] = [
    {
      id: '1',
      amount: 100,
      transactionType: { id: '456', name: 'Expense' },
      user: {
        id: '1',
        name: 'Test User',
        firstName: 'Test',
        email: '',
        birthdate: new Date().getTime(),
        password: '4711',
        isAdminRole: false,
        refreshToken: '',
      },
    },
  ];

  const mockingBudgetService = {
    findAllByUserId: jest.fn().mockResolvedValue(mockedBudgets),
    createBudget: jest.fn().mockResolvedValue(mockedBudgets[0]),
    deleteBudget: jest.fn(),
    editBudget: jest.fn().mockResolvedValue(mockedBudgets[0]),
  };

  const mockingTokenService = {
    extractUserIdFromToken: jest.fn().mockResolvedValue('1'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BudgetController],
      providers: [
        {
          provide: BudgetService,
          useValue: mockingBudgetService,
        },
        {
          provide: AccessTokenHelperService,
          useValue: mockingTokenService,
        },
      ],
    }).compile();

    controller = module.get<BudgetController>(BudgetController);
    service = module.get<BudgetService>(BudgetService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should find budgets by userId', async () => {
    const result = await controller.findAllByAccessToken('Bearer token');
    expect(result).toEqual(mockedBudgets);
    expect(mockingBudgetService.findAllByUserId).toHaveBeenCalledWith('1');
  });

  it('should create a budget', async () => {
    const body = {
      amount: 100,
      transactionTypeId: '456',
    };

    const result = await controller.createBudget('Bearer token', body);
    expect(result).toEqual(expect.objectContaining({ amount: 100 }));
    expect(service.createBudget).toHaveBeenCalled();
  });

  it('should delete a budget', async () => {
    const budgetId = '1';

    await controller.deleteBudget('Bearer token', budgetId);
    expect(service.findAllByUserId).toHaveBeenCalled();
    expect(service.deleteBudget).toHaveBeenCalledWith(budgetId);
  });
});
