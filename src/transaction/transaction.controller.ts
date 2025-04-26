import { Body, Controller, Get, Headers, Post, Query } from '@nestjs/common';
import { Transaction } from './entities/transaction.entity';
import { TransactionService } from './transaction.service';
import { extractUserIdFromToken } from '../helper/accesstokenhelper';

@Controller('transaction')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Get()
  public async findTransactionsByAccessToken(
    @Headers('Authorization') accessToken: string,
  ): Promise<Transaction[] | null> {
    const userId = extractUserIdFromToken(accessToken);

    return this.transactionService.findAllByUserId(userId);
  }

  @Get('months')
  public async findTransactionsForMonths(
    @Headers('Authorization') accessToken: string,
    @Query('numberOfMonths') numberOfMonths: number,
  ): Promise<Transaction[] | null> {
    const userId = extractUserIdFromToken(accessToken);

    return this.transactionService.findTransactionsForMonths(
      userId,
      numberOfMonths,
    );
  }

  @Post()
  public createTransaction(
    @Body() transaction: Transaction,
  ): Promise<Transaction> {
    return this.transactionService.createTransaction(transaction);
  }
}
