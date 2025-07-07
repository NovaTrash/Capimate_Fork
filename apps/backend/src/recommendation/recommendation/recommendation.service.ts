import { Injectable, Logger } from '@nestjs/common';
import { TransactionService } from '../../transaction/transaction.service';
import { Transaction } from '../../transaction/entities/transaction.entity';
import { RECOMMENDATION_MESSAGES, TRANSACTION_CATEGORY_NAMES, RATIO_THRESHOLDS } from './recommendation.constants';

@Injectable()
export class RecommendationService {
  private readonly logger = new Logger(RecommendationService.name);

  constructor(private readonly transactionService: TransactionService) {}

  async getAllTransactions(userId: string): Promise<Transaction[]> {
    return await this.transactionService.findAllByUserId(userId);
  }

  async getExpensesSumForTransactionTypeNames(userId: string, transactionTypeNames: string[]): Promise<number> {
    let sum = 0;
    try {
      const transactions = await this.getAllTransactions(userId);
      transactions.forEach((transaction) => {
        if (transaction.transactionType?.name && transactionTypeNames.includes(transaction.transactionType.name)) {
          sum += parseFloat(transaction.amount as unknown as string);
        }
      });
    } catch (error) {
      this.logger.error(`Error fetching transactions for user ${userId}:`, error);

      return 0;
    }

    return sum;
  }

  private async checkCategoryRatio(
    userId: string,
    incomeSum: number,
    categoryNames: string[],
    threshold: number,
    okMessage: string,
    tooHighMessage: string,
  ): Promise<string> {
    const expensesSum = await this.getExpensesSumForTransactionTypeNames(userId, categoryNames);

    if (expensesSum === 0) {
      return '';
    }

    if (incomeSum === 0) {
      return '';
    }

    const ratio = Math.abs(expensesSum / incomeSum);

    if (ratio <= threshold) {
      return okMessage;
    } else {
      return tooHighMessage;
    }
  }

  async getRecommendation(userId: string): Promise<string> {
    const incomeSum = await this.getExpensesSumForTransactionTypeNames(userId, TRANSACTION_CATEGORY_NAMES.INCOME);

    if (incomeSum === 0) {
      return RECOMMENDATION_MESSAGES.NO_INCOME_RECORDED;
    }

    const recommendations: string[] = [];

    const fixedExpensesRecommendation = await this.checkCategoryRatio(
      userId,
      incomeSum,
      TRANSACTION_CATEGORY_NAMES.FIXED_EXPENSES,
      RATIO_THRESHOLDS.FIXED_EXPENSES,
      RECOMMENDATION_MESSAGES.FIXED_EXPENSES_OK,
      RECOMMENDATION_MESSAGES.FIXED_EXPENSES_TOO_HIGH,
    );
    if (fixedExpensesRecommendation) {
      recommendations.push(fixedExpensesRecommendation);
    }

    const freeTimeExpensesRecommendation = await this.checkCategoryRatio(
      userId,
      incomeSum,
      TRANSACTION_CATEGORY_NAMES.FREE_TIME_EXPENSES,
      RATIO_THRESHOLDS.FREE_TIME_EXPENSES,
      RECOMMENDATION_MESSAGES.FREE_TIME_EXPENSES_OK,
      RECOMMENDATION_MESSAGES.FREE_TIME_EXPENSES_TOO_HIGH,
    );
    if (freeTimeExpensesRecommendation) {
      recommendations.push(freeTimeExpensesRecommendation);
    }

    const investmentsRecommendation = await this.checkCategoryRatio(
      userId,
      incomeSum,
      TRANSACTION_CATEGORY_NAMES.INVESTMENTS,
      RATIO_THRESHOLDS.INVESTMENTS,
      RECOMMENDATION_MESSAGES.INVESTMENTS_OK,
      RECOMMENDATION_MESSAGES.INVESTMENTS_TOO_HIGH,
    );
    if (investmentsRecommendation) {
      recommendations.push(investmentsRecommendation);
    }

    return recommendations.filter(Boolean).join(' ');
  }
}
