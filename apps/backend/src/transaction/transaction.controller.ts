import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpException,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Res,
} from '@nestjs/common';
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
  @ApiResponse({ status: 404, description: 'User not found.' })
  @ApiResponse({ status: 500, description: 'Failed to retrieve transactions.' })
  public async findTransactionsByAccessToken(@Headers('Authorization') accessToken: string): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);

    try {
      const transactions = await this.transactionService.findAllByUserId(userId);

      return plainToInstance(TransactionDto, transactions);
    } catch (error) {
      console.error('Error retrieving transactions:', error);
      throw new HttpException((error as Error).message ?? 'Failed to load transactions', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('transactionsForTimePeriod')
  @ApiQuery({ name: 'timeUnitCount', type: Number, description: 'Anzahl der Monate, für die Transaktionen abgerufen werden sollen.' })
  @ApiQuery({ name: 'timeUnit', type: String, description: 'Einheit der Zeit (days/weeks/months/years).' })
  @ApiResponse({ status: 200, description: 'Transaktionen erfolgreich abgerufen.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 400, description: 'Ungültige Anfrageparameter.' })
  @ApiResponse({ status: 401, description: 'Nicht autorisierter Zugriff.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
  @ApiResponse({ status: 500, description: 'Interner Serverfehler.' })
  public async getTransactionsForTimePeriod(
    @Headers('Authorization') accessToken: string,
    @Query('timeUnitCount') timeUnitCount: number,
    @Query('timeUnit') timeUnit: string,
  ): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);

    if (!['days', 'weeks', 'months', 'years'].includes(timeUnit) || timeUnitCount <= 0) {
      throw new HttpException('Invalid time unit. Must be one of: days, weeks, months, years.', HttpStatus.BAD_REQUEST);
    }

    try {
      const transactions = await this.transactionService.findTransactionsForTimePeriod(userId, timeUnitCount, timeUnit);

      return plainToInstance(TransactionDto, transactions);
    } catch (error) {
      console.error('Error retrieving transactions for time period:', error);
      throw new HttpException(
        (error as Error).message ?? 'Failed to retrieve transactions for the specified time period',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post()
  @ApiBody({ type: CsvUploadItemDto })
  @ApiResponse({ status: 201, description: 'Transaction successfully created.', type: TransactionDto })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
  @ApiResponse({ status: 500, description: 'Failed to create transaction.' })
  public async uploadTransaction(@Headers('Authorization') accessToken: string, @Body() body: CsvUploadItemDto): Promise<TransactionDto> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);

    if (!body || !body.amount || !body.transactionDate) {
      throw new HttpException('Invalid transaction data provided.', HttpStatus.BAD_REQUEST);
    }

    try {
      const transaction = await this.transactionService.createTransactionManually(userId, body);

      return plainToInstance(TransactionDto, transaction);
    } catch (error) {
      console.error('Error creating transaction:', error);
      throw new HttpException((error as Error).message ?? 'Failed to create transaction', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('above')
  @ApiQuery({ name: 'amount', type: Number, description: 'Minimaler Betrag für gefilterte Transaktionen.' })
  @ApiResponse({ status: 200, description: 'Transactions successfully retrieved.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
  @ApiResponse({ status: 500, description: 'Failed to retrieve transactions above the specified amount.' })
  public async findTransactionsAboveAmount(
    @Headers('Authorization') accessToken: string,
    @Query('amount') amount: number,
  ): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);

    if (!amount) {
      throw new HttpException('Amount query parameter is required.', HttpStatus.BAD_REQUEST);
    }

    try {
      const transactions = await this.transactionService.findTransactionsAboveAmount(userId, amount);

      return plainToInstance(TransactionDto, transactions);
    } catch (error) {
      console.error('Error retrieving transactions above amount:', error);
      throw new HttpException((error as Error).message ?? 'Failed to retrieve transactions above amount', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('under')
  @ApiQuery({ name: 'amount', type: Number, description: 'Maximaler Betrag für gefilterte Transaktionen.' })
  @ApiResponse({ status: 200, description: 'Transactions successfully retrieved.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
  @ApiResponse({ status: 500, description: 'Failed to retrieve transactions under the specified amount.' })
  public async findTransactionsUnderAmount(
    @Headers('Authorization') accessToken: string,
    @Query('amount') amount: number,
  ): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);

    if (!amount) {
      throw new HttpException('Amount query parameter is required.', HttpStatus.BAD_REQUEST);
    }

    try {
      const transactions = await this.transactionService.findTransactionsUnderAmount(userId, amount);

      return plainToInstance(TransactionDto, transactions);
    } catch (error) {
      console.error('Error retrieving transactions under amount:', error);
      throw new HttpException((error as Error).message ?? 'Failed to retrieve transactions under amount', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('byTransactionTypeId')
  @ApiQuery({ name: 'transactionTypeId', type: String, description: 'Alle Transactionen, die zu dem User + übergebener TransactionTypeId passen' })
  @ApiResponse({ status: 200, description: 'Transactions successfully retrieved.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
  @ApiResponse({ status: 500, description: 'Failed to retrieve transactions by transaction type ID.' })
  public async findTransactionsByTransactionId(
    @Headers('Authorization') accessToken: string,
    @Query('transactionTypeId') transactionTypeId: string,
  ): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);

    if (!transactionTypeId) {
      throw new HttpException('TransactionTypeId query parameter is required.', HttpStatus.BAD_REQUEST);
    }

    try {
      const transactions = await this.transactionService.findTransactionsByTransactionType(userId, transactionTypeId);
      return plainToInstance(TransactionDto, transactions);
    } catch (error) {
      console.error('Error retrieving transactions by transaction type ID:', error);
      throw new HttpException((error as Error).message ?? 'Failed to retrieve transactions by transaction type ID', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('byKeyword')
  @ApiQuery({ name: 'keyword', type: String, description: 'Nach welchen Keyword in der Bescheribung der Transaktion geschaut werden soll' })
  @ApiResponse({ status: 200, description: 'Transactions successfully retrieved.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
  @ApiResponse({ status: 500, description: 'Failed to retrieve transactions by keyword in description.' })
  public async findTransactionByKeywordInDescription(
    @Headers('Authorization') accessToken: string,
    @Query('keyword') keyword: string,
  ): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);

    if (!keyword) {
      throw new HttpException('Keyword query parameter is required.', HttpStatus.BAD_REQUEST);
    }

    try {
      const transactions = await this.transactionService.findTransactionsByKeywordInDescription(userId, keyword);
      return plainToInstance(TransactionDto, transactions);
    } catch (error) {
      console.error('Error retrieving transactions by keyword in description:', error);
      throw new HttpException(
        (error as Error).message ?? 'Failed to retrieve transactions by keyword in description',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('betweenDates')
  @ApiQuery({ name: 'fromTimeStamp', type: Number })
  @ApiQuery({ name: 'toTimeStamp', type: Number })
  @ApiResponse({ status: 200, description: 'Transactions successfully retrieved.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
  @ApiResponse({ status: 500, description: 'Failed to retrieve transactions between the specified dates.' })
  public async findTransactionBetweenDates(
    @Headers('Authorization') accessToken: string,
    @Query('fromTimeStamp') fromTimeStamp: number,
    @Query('toTimeStamp') toTimeStamp: number,
  ): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);

    if (!fromTimeStamp || !toTimeStamp) {
      throw new HttpException('Both fromTimeStamp and toTimeStamp query parameters are required.', HttpStatus.BAD_REQUEST);
    }

    try {
      const transactions = await this.transactionService.findTransactionsBetweenDates(userId, fromTimeStamp, toTimeStamp);

      return plainToInstance(TransactionDto, transactions);
    } catch (error) {
      console.error('Error retrieving transactions between dates:', error);
      throw new HttpException(
        (error as Error).message ?? 'Failed to retrieve transactions between the specified dates',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('filtersearch')
  @ApiResponse({ status: 200, description: 'Transactions successfully retrieved.', type: TransactionDto, isArray: true })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
  @ApiResponse({ status: 500, description: 'Failed to retrieve transactions with the specified filters.' })
  public async findTransactionWithFilters(
    @Headers('Authorization') accessToken: string,
    @Query('amount') amount?: number,
    @Query('transactionDate') transactionDate?: number,
    @Query('transactionTypeId') transactionTypeId?: string | string[],
    @Query('description') description?: string,
  ): Promise<TransactionDto[]> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);

    try {
      const transactions = await this.transactionService.findTransactionWithFilters({
        userId,
        amount,
        transactionDate,
        transactionTypeId,
        description,
      });

      return plainToInstance(TransactionDto, transactions);
    } catch (error) {
      console.error('Error retrieving transactions with filters:', error);
      throw new HttpException(
        (error as Error).message ?? 'Failed to retrieve transactions with the specified filters',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':id')
  @ApiResponse({ status: 200, description: 'Transaction successfully deleted.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  @ApiResponse({ status: 404, description: 'Transaction or User not found.' })
  @ApiResponse({ status: 500, description: 'Failed to delete transaction.' })
  public async deleteTransaction(@Headers('Authorization') accessToken: string, @Param('id') id: string): Promise<void> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);
    const transactions = await this.transactionService.findAllByUserId(userId);
    const transaction = transactions.find((transaction) => transaction.id === id);

    if (!transaction) {
      throw new HttpException('Transaction not found or does not belong to the user', HttpStatus.NOT_FOUND);
    }

    try {
      await this.transactionService.deleteTransaction(id);
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw new HttpException((error as Error).message ?? 'Failed to delete transaction', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Patch(':id')
  @ApiBody({ type: TransactionDto })
  @ApiResponse({ status: 200, description: 'Transaction successfully updated.', type: TransactionDto })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  @ApiResponse({ status: 404, description: 'Transaction or User not found.' })
  @ApiResponse({ status: 500, description: 'Failed to update transaction.' })
  public async editTransaction(
    @Headers('Authorization') accessToken: string,
    @Param('id') id: string,
    @Body() body: TransactionDto,
  ): Promise<TransactionDto> {
    const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);
    const transaction = await this.transactionService.editTransaction(userId, id, body);

    if (!transaction) {
      throw new HttpException('Transaction not found or does not belong to the user', HttpStatus.NOT_FOUND);
    }

    try {
      return plainToInstance(TransactionDto, transaction);
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw new HttpException((error as Error).message ?? 'Failed to update transaction', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('export')
  @ApiResponse({ status: 200, description: 'CSV export initiated.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access token.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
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
