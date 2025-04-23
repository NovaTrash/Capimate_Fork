import {
  Body,
  Controller,
  Get,
  Headers,
  Post,
} from '@nestjs/common';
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

  @Post()
  public createTransaction(
    @Body() transaction: Transaction,
  ): Promise<Transaction> {
    return this.transactionService.createTransaction(transaction);
  }
}
