import { Injectable } from '@nestjs/common';
import { TransactionService } from '../../transaction/transaction.service';
import { Transaction } from '../../transaction/entities/transaction.entity';

@Injectable()
export class RecommendationService {
  constructor(private readonly transactionService: TransactionService) {}

  protected FIXED_EXPANSES_TYPE_NAMES: string[] = ['rent', 'food', 'transportation', 'health', 'insurance'];
  protected FREE_TIME_EXPANSES_TYPE_NAMES: string[] = [
    'entertainment',
    'education',
    'pets',
    'miscellaneous',
    'shopping',
    'utilities',
    'gifts',
    'home',
  ];
  protected INVESTMENTS_TYPE_NAMES: string[] = ['savings', 'investments'];
  protected INCOME_TYPE_NAMES: string[] = ['wages', 'selling'];

  async getAllTransactions(userId: string): Promise<Transaction[]> {
    return await this.transactionService.findAllByUserId(userId);
  }

  async getExpensesSumForTransactionTypeNames(userId: string, transactionTypeNames: string[]): Promise<number> {
    let sum = 0;

    try {
      const transactions = await this.getAllTransactions(userId);

      transactions.forEach((transaction) => {
        if (transactionTypeNames.includes(transaction.transactionType?.name)) {
          sum += transaction.amount;
        }
      });
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }

    return Promise.resolve(sum);
  }

  async getRecommendation(userId: string): Promise<string> {
    const incomeTransactions = await this.getExpensesSumForTransactionTypeNames(userId, this.INCOME_TYPE_NAMES);
    let responseString = '';

    if (incomeTransactions === 0 || !incomeTransactions) {
      return 'Keine Einnahmen erfasst – bitte fügen Sie Ihre Einnahmen hinzu, um eine Empfehlung zu erhalten.';
    }

    const fixedString = await this.checkRatioFixedExpanses(userId, responseString, incomeTransactions);
    const fixedFreeTimeString = await this.checkRatioFreeTimeExpanses(userId, responseString, incomeTransactions);
    const investemntsString = await this.checkRatioInvestmentsExpanses(userId, responseString, incomeTransactions);

    responseString = fixedString.concat(' ').concat(fixedFreeTimeString).concat(' ').concat(investemntsString);

    return Promise.resolve(responseString);
  }

  private async checkRatioFixedExpanses(userId: string, responseString: string, incomeTransactions: number): Promise<string> {
    const expansesFixedTransactions = await this.getExpensesSumForTransactionTypeNames(userId, this.FIXED_EXPANSES_TYPE_NAMES);

    const ratioFixedExpanses = (expansesFixedTransactions / incomeTransactions) * -1;

    if (ratioFixedExpanses == 0) {
      return Promise.resolve('');
    }

    if (ratioFixedExpanses <= 0.5) {
      responseString = responseString.concat('Ihre Fixkosten sind im Rahmen. Achten Sie darauf, dass sie nicht zu hoch werden.');
    } else {
      responseString = responseString.concat('Ihre Fixkosten sind zu hoch. Überlegen Sie, ob Sie hier Einsparungen vornehmen können.');
    }

    return Promise.resolve(responseString);
  }

  private async checkRatioFreeTimeExpanses(userId: string, responseString: string, incomeTransactions: number): Promise<string> {
    const expansesFreeTimeTransactions = await this.getExpensesSumForTransactionTypeNames(userId, this.FREE_TIME_EXPANSES_TYPE_NAMES);

    const ratioFreeTimeExpanses = (expansesFreeTimeTransactions / incomeTransactions) * -1;

    if (ratioFreeTimeExpanses == 0) {
      return Promise.resolve('');
    }

    if (ratioFreeTimeExpanses <= 0.3) {
      responseString = responseString.concat('Ihre Freizeit-Ausgaben sind im Rahmen. Achten Sie darauf, dass sie nicht zu hoch werden.');
    } else {
      responseString = responseString.concat('Ihre Freizeit-Ausgaben sind zu hoch. Überlegen Sie, ob Sie hier Einsparungen vornehmen können.');
    }

    return Promise.resolve(responseString);
  }

  private async checkRatioInvestmentsExpanses(userId: string, responseString: string, incomeTransactions: number): Promise<string> {
    const expansesInvestmentsTransactions = await this.getExpensesSumForTransactionTypeNames(userId, this.INVESTMENTS_TYPE_NAMES);

    const ratioInvestmentsExpanses = (expansesInvestmentsTransactions / incomeTransactions) * -1;

    if (ratioInvestmentsExpanses == 0) {
      return Promise.resolve('');
    }

    if (ratioInvestmentsExpanses <= 0.2) {
      responseString = responseString.concat('Ihre Investitionen sind im Rahmen. Achten Sie darauf, dass sie nicht zu hoch werden.');
    } else {
      responseString = responseString.concat('Ihre Investitionen sind zu hoch. Überlegen Sie, ob Sie hier Einsparungen vornehmen können.');
    }

    return Promise.resolve(responseString);
  }
}
