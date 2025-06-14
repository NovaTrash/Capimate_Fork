import { Body, Controller, Delete, Get, Headers, Param, Patch, Post, Query, Res } from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { CsvUploadItemDto } from '../csvupload/dto/upload-csv.dto';
import { ApiBody, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { TransactionDto } from './dto/transaction.dto';
import { plainToInstance } from 'class-transformer';
import { AccessTokenHelperService } from '../accesstokenhelper/access-token-helper.service';
import { Response } from 'express';

@Controller('transaction')
export class TransactionController {
  constructor(
    private readonly transactionService: TransactionService,
    private readonly accessTokenHelperService: AccessTokenHelperService,
  ) {}

  @Get()
  @ApiResponse({ status: 200, description: 'Transactions successfully retrieved.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  @ApiResponse({ status: 500, description: 'Failed to retrieve transactions.' })
  public async findTransactionsByAccessToken(@Headers('Authorization') accessToken: string): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);
    const transactions = await this.transactionService.findAllByUserId(userId);

    return plainToInstance(TransactionDto, transactions);
  }

  @Get('transactionsForTimePeriod')
  @ApiQuery({ name: 'timeUnitCount', type: Number, description: 'Anzahl der Monate, für die Transaktionen abgerufen werden sollen.' })
  @ApiQuery({ name: 'timeUnit', type: String, description: 'Einheit der Zeit (days/weeks/months/years).' })
  @ApiResponse({ status: 200, description: 'Transaktionen erfolgreich abgerufen.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 400, description: 'Ungültige Anfrageparameter.' })
  @ApiResponse({ status: 401, description: 'Nicht autorisierter Zugriff.' })
  @ApiResponse({ status: 500, description: 'Interner Serverfehler.' })
  public async getTransactionsForTimePeriod(
    @Headers('Authorization') accessToken: string,
    @Query('timeUnitCount') timeUnitCount: number,
    @Query('timeUnit') timeUnit: string,
  ): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);
    const transactions = await this.transactionService.findTransactionsForTimePeriod(userId, timeUnitCount, timeUnit);

    return plainToInstance(TransactionDto, transactions);
  }

  @Post()
  @ApiBody({ type: CsvUploadItemDto })
  @ApiResponse({ status: 201, description: 'Transaction successfully created.', type: TransactionDto })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  public async uploadTransaction(@Headers('Authorization') accessToken: string, @Body() body: CsvUploadItemDto): Promise<TransactionDto> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);
    const transaction = await this.transactionService.createTransactionManually(userId, body);

    return plainToInstance(TransactionDto, transaction);
  }

  @Get('above')
  @ApiQuery({ name: 'amount', type: Number, description: 'Minimaler Betrag für gefilterte Transaktionen.' })
  @ApiResponse({ status: 200, description: 'Transactions successfully retrieved.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  public async findTransactionsAboveAmount(
    @Headers('Authorization') accessToken: string,
    @Query('amount') amount: number,
  ): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);
    const transactions = await this.transactionService.findTransactionsAboveAmount(userId, amount);
    return plainToInstance(TransactionDto, transactions);
  }

  @Get('under')
  @ApiQuery({ name: 'amount', type: Number, description: 'Maximaler Betrag für gefilterte Transaktionen.' })
  @ApiResponse({ status: 200, description: 'Transactions successfully retrieved.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  public async findTransactionsUnderAmount(
    @Headers('Authorization') accessToken: string,
    @Query('amount') amount: number,
  ): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);
    const transactions = await this.transactionService.findTransactionsUnderAmount(userId, amount);
    return plainToInstance(TransactionDto, transactions);
  }

  @Get('byTransactionTypeId')
  @ApiQuery({ name: 'transactionTypeId', type: String, description: 'Alle Transactionen, die zu dem User + übergebener TransactionTypeId passen' })
  @ApiResponse({ status: 200, description: 'Transactions successfully retrieved.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  public async findTransactionsByTransactionId(
    @Headers('Authorization') accessToken: string,
    @Query('transactionTypeId') transactionTypeId: string,
  ): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);
    const transactions = await this.transactionService.findTransactionsByTransactionType(userId, transactionTypeId);
    return plainToInstance(TransactionDto, transactions);
  }

  @Get('byKeyword')
  @ApiQuery({ name: 'keyword', type: String, description: 'Nach welchen Keyword in der Bescheribung der Transaktion geschaut werden soll' })
  @ApiResponse({ status: 200, description: 'Transactions successfully retrieved.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  public async findTransactionByKeywordInDescription(
    @Headers('Authorization') accessToken: string,
    @Query('keyword') keyword: string,
  ): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);
    const transactions = await this.transactionService.findTransactionsByKeywordInDescription(userId, keyword);
    return plainToInstance(TransactionDto, transactions);
  }

  @Get('betweenDates')
  @ApiQuery({ name: 'fromTimeStamp', type: Number })
  @ApiQuery({ name: 'toTimeStamp', type: Number })
  @ApiResponse({ status: 200, description: 'Transactions successfully retrieved.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  public async findTransactionBetweenDates(
    @Headers('Authorization') accessToken: string,
    @Query('fromTimeStamp') fromTimeStamp: number,
    @Query('toTimeStamp') toTimeStamp: number,
  ): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);
    const transactions = await this.transactionService.findTransactionsBetweenDates(userId, fromTimeStamp, toTimeStamp);
    return plainToInstance(TransactionDto, transactions);
  }

  @Get('filtersearch')
  @ApiResponse({ status: 200, description: 'Transactions successfully retrieved.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  public async findTransactionWithFilters(
    @Headers('Authorization') accessToken: string,
    @Query('amount') amount?: number,
    @Query('transactionDate') transactionDate?: number,
    @Query('transactionTypeId') transactionTypeId?: string | string[],
    @Query('description') description?: string,
  ): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);

    const transactions = await this.transactionService.findTransactionWithFilters({
      userId,
      amount,
      transactionDate,
      transactionTypeId,
      description,
    });

    return plainToInstance(TransactionDto, transactions);
  }

  @Delete(':id')
  @ApiResponse({ status: 200, description: 'Transaction successfully deleted.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  @ApiResponse({ status: 404, description: 'Transaction not found.' })
  public async deleteTransaction(@Headers('Authorization') accessToken: string, @Param('id') id: string): Promise<void> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);
    const transactions = await this.transactionService.findAllByUserId(userId);
    const transaction = transactions.find((transaction) => transaction.id === id);

    if (!transaction) {
      throw new Error('Transaction not found');
    }

    await this.transactionService.deleteTransaction(id);
  }

  @Patch(':id')
  @ApiBody({ type: TransactionDto })
  @ApiResponse({ status: 200, description: 'Transaction successfully updated.', type: TransactionDto })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  public async editTransaction(
    @Headers('Authorization') accessToken: string,
    @Param('id') id: string,
    @Body() body: TransactionDto,
  ): Promise<TransactionDto> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);
    const transaction = await this.transactionService.editTransaction(userId, id, body);

    if (!transaction) {
      throw new Error('Transaction not found or does not belong to the user');
    }

    return plainToInstance(TransactionDto, transaction);
  }

  @Get('export')
  @ApiResponse({ status: 200, description: 'CSV export initiated.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  @ApiResponse({ status: 500, description: 'Failed to export transactions.' })
  public async exportTransactionsAsCSV(
    @Headers('Authorization') accessToken: string,
    @Res() res: Response,
    @Query('fromTimeStamp') fromTimeStamp: number,
    @Query('toTimeStamp') toTimeStamp: number,
  ): Promise<void> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);

    try {
      const csvString = await this.transactionService.exportTransactionsToCsvString(userId, fromTimeStamp, toTimeStamp);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="transactions-${Date.now()}.csv"`);
      res.send(csvString);
    } catch (error) {
      console.error('Error exporting transactions to CSV:', error);
      res.status(500).send('Failed to export transactions');
    }
  }
}
