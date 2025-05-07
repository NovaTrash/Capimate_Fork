import { Body, Controller, Get, Headers, Post, Query } from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { extractUserIdFromToken } from '../helper/accesstokenhelper';
import { CsvUploadItemDto } from '../csvupload/dto/upload-csv.dto';
import { ApiBody, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { TransactionDto } from './dto/transaction.dto';
import { Transaction } from './entities/transaction.entity';

@Controller('transaction')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Get()
  @ApiResponse({ status: 200, description: 'Transactions successfully retrieved.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  @ApiResponse({ status: 500, description: 'Failed to retrieve transactions.' })
  public async findTransactionsByAccessToken(@Headers('Authorization') accessToken: string): Promise<TransactionDto[] | null> {
    const userId = extractUserIdFromToken(accessToken);

    return this.transactionService.findAllByUserId(userId);
  }

  @Get('months')
  @ApiQuery({ name: 'numberOfMonths', type: Number, description: 'Anzahl der Monate, für die Transaktionen abgerufen werden sollen.' })
  @ApiResponse({ status: 200, description: 'Transaktionen erfolgreich abgerufen.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 400, description: 'Ungültige Anfrageparameter.' })
  @ApiResponse({ status: 401, description: 'Nicht autorisierter Zugriff.' })
  @ApiResponse({ status: 500, description: 'Interner Serverfehler.' })
  public async findTransactionsForMonths(
    @Headers('Authorization') accessToken: string,
    @Query('numberOfMonths') numberOfMonths: number,
  ): Promise<TransactionDto[] | null> {
    const userId = extractUserIdFromToken(accessToken);

    return this.transactionService.findTransactionsForMonths(userId, numberOfMonths);
  }

  @Post()
  @ApiBody({ type: CsvUploadItemDto })
  @ApiResponse({ status: 201, description: 'Transaction successfully created.' })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  public uploadTransaction(@Headers('Authorization') accessToken: string, @Body() body: CsvUploadItemDto) {
    const userId = extractUserIdFromToken(accessToken);

    return this.transactionService.createTransactionManually(userId, body);
  }

  @Get('above')
  @ApiResponse({ status: 201, description: 'Transactions successfully retrieved.' })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  public findTransactionsAboveAmount(@Headers('Authorization') accessToken: string, @Query('amount') amount: number): Promise<Transaction[]> {
    const userId = extractUserIdFromToken(accessToken);
    return this.transactionService.findTransactionsAboveAmount(userId, amount);
  }

  @Get('under')
  @ApiResponse({ status: 201, description: 'Transactions successfully retrieved.' })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  public findTransactionsUnderAmount(@Headers('Authorization') accessToken: string, @Query('amount') amount: number): Promise<Transaction[]> {
    const userId = extractUserIdFromToken(accessToken);
    return this.transactionService.findTransactionsUnderAmount(userId, amount);
  }
}
