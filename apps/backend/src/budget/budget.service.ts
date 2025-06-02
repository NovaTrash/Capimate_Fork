import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Budget } from './entities/budget.entity';
import { Repository } from 'typeorm';

@Injectable()
export class BudgetService {
  constructor(
    @InjectRepository(Budget)
    private readonly budgetRepository: Repository<Budget>,
  ) {}

  public findAllByUserId(userId: string): Promise<Budget[]> {
    return this.budgetRepository.find({ where: { user: { id: userId } } });
  }

  public createBudget(budget: Budget): Promise<Budget> {
    return this.budgetRepository.save(budget);
  }

  public async deleteBudget(budgetId: string): Promise<void> {
    return await this.budgetRepository.delete(budgetId).then(() => {
      return;
    });
  }

  public async editBudget(budgetId: string, budget: Budget): Promise<Budget> {
    const existingBudget = await this.budgetRepository.findOne({ where: { id: budgetId } });

    if (!existingBudget) {
      throw new Error('Budget not found');
    }

    existingBudget.amount = budget.amount;
    existingBudget.transactionType = budget.transactionType;

    return this.budgetRepository.save(existingBudget);
  }
}
