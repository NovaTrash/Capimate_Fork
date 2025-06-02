import { Test, TestingModule } from '@nestjs/testing';
import { BudgetService } from './budget.service';
import { Budget } from './entities/budget.entity';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';

describe('BudgetService', () => {
  let service: BudgetService;
  let repository: Repository<Budget>;

  const mockBudgetRepository = {
    find: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BudgetService, { provide: getRepositoryToken(Budget), useValue: mockBudgetRepository }],
    }).compile();

    service = module.get<BudgetService>(BudgetService);
    repository = module.get<Repository<Budget>>(getRepositoryToken(Budget));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should find budgets by userId', async () => {
    const budgets = [{ id: '1', amount: 100, transactionType: { id: '456' }, user: { id: '123' } } as Budget];
    mockBudgetRepository.find.mockResolvedValue(budgets);

    const result = await service.findAllByUserId('123');
    expect(result).toEqual(budgets);
    expect(mockBudgetRepository.find).toHaveBeenCalledWith({ where: { user: { id: '123' } } });
  });

  it('should create a budget', async () => {
    const budget = { amount: 200, transactionType: { id: '456' }, user: { id: '123' } } as Budget;
    mockBudgetRepository.save.mockResolvedValue(budget);

    const result = await service.createBudget(budget);
    expect(result).toEqual(budget);
    expect(mockBudgetRepository.save).toHaveBeenCalledWith(budget);
  });

  it('should delete a budget', async () => {
    const budgetId = '1';
    mockBudgetRepository.delete.mockResolvedValue({ affected: 1 });

    await service.deleteBudget(budgetId);
    expect(mockBudgetRepository.delete).toHaveBeenCalledWith(budgetId);
  });

  it('should edit a budget', async () => {
    const budgetId = '1';
    const existingBudget = { id: budgetId, amount: 100, transactionType: { id: '456' }, user: { id: '123' } } as Budget;
    const updatedBudget = { amount: 200, transactionType: { id: '456' }, user: { id: '123' } } as Budget;

    mockBudgetRepository.findOne.mockResolvedValue(existingBudget);
    mockBudgetRepository.save.mockResolvedValue({ ...existingBudget, ...updatedBudget });

    const result = await service.editBudget(budgetId, updatedBudget);
    expect(result).toEqual({ ...existingBudget, ...updatedBudget });
    expect(mockBudgetRepository.findOne).toHaveBeenCalledWith({ where: { id: budgetId } });
    expect(mockBudgetRepository.save).toHaveBeenCalledWith({ ...existingBudget, ...updatedBudget });
  });
});
