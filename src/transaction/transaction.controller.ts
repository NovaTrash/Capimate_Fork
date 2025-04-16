import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { Transaction } from './entities/transaction.entity';
import { TransactionService } from './transaction.service';

@Controller('transaction')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Get()
  public findAllTransactions(): Promise<Transaction[]> {
    return this.transactionService.findAll();
  }

  @Get('userId/:id')
  public findTransactionsByUserId(
    @Param('userId') userId: string,
  ): Promise<Transaction[] | null> {
    return this.transactionService.findAllByUserId(userId);
  }

  @Post()
  public createTransaction(
    @Body() transaction: Transaction,
  ): Promise<Transaction> {
    return this.transactionService.createTransaction(transaction);
  }
}
