import { Body, Controller, Get, Headers, Post, Query } from '@nestjs/common';
import { Transaction } from './entities/transaction.entity';
import { TransactionService } from './transaction.service';
import { extractUserIdFromToken } from '../helper/accesstokenhelper';
import { CsvUploadItemDto } from '../csvupload/dto/upload-csv.dto';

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
  public async uploadTransaction(
    @Headers('Authorization') accessToken: string,
    @Body() body: CsvUploadItemDto,
  ) {
    const userId = extractUserIdFromToken(accessToken);
    return this.transactionService.createTransactionManually(userId, body);
  }
}
