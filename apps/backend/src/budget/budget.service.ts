import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Budget } from './entities/budget.entity';
import { Repository } from 'typeorm';
import { BudgetDto } from './dto/budget.dto';
import { User } from '../users/entities/user.entity';
import { TransactionType } from '../transaction/entities/transaction-type.entity';

@Injectable()
export class BudgetService {
  constructor(
    @InjectRepository(Budget)
    private readonly budgetRepository: Repository<Budget>,
  ) {}

  public findAllByUserId(userId: string): Promise<Budget[]> {
    return this.budgetRepository.find({ where: { user: { id: userId } } });
  }

  public createBudget(userId: string, budget: BudgetDto): Promise<Budget> {
    const newBudget = new Budget();

    newBudget.user = { id: userId } as User;
    newBudget.amount = budget.amount;
    newBudget.transactionType = { id: budget.transactionTypeId } as TransactionType;

    return this.budgetRepository.save(newBudget);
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
