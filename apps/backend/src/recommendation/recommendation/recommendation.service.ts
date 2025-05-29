import { Injectable } from '@nestjs/common';
import { TransactionService } from '../../transaction/transaction.service';

@Injectable()
export class RecommendationService {
  constructor(private readonly transactionService: TransactionService) {}

  async getRecommendation(userId: string): Promise<string> {
    const { income, expense } = await this.transactionService.getIncomeAndExpenses(userId);

    if (income === 0) {
      return 'Keine Einnahmen erfasst – bitte fügen Sie Ihre Einnahmen hinzu, um eine Empfehlung zu erhalten.';
    }

    const ratio = expense / income;

    if (ratio > 0.9) {
      return 'Ihre Ausgaben sind sehr hoch im Verhältnis zu Ihren Einnahmen. Prüfen Sie Möglichkeiten zum Sparen.';
    }

    if (ratio < 0.6) {
      return 'Sie haben finanziellen Spielraum. Erwägen Sie Rücklagen oder Investitionen.';
    }

    return 'Ihr Budget ist im gesunden Gleichgewicht. Weiter so!';
  }
}
