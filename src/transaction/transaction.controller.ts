import { Body, Controller, Get, Headers, Post } from '@nestjs/common';
import { Transaction } from './entities/transaction.entity';
import { TransactionService } from './transaction.service';
import * as jwt from 'jsonwebtoken';

interface DecodedToken {
  sub: string;
  email: string;
  iat: number;
  exp: number;
}

@Controller('transaction')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Get()
  public async findTransactionsByAccessToken(
    @Headers('Authorization') accessToken: string,
  ): Promise<Transaction[] | null> {
    const userId = this.extractUserIdFromToken(accessToken);

    return this.transactionService.findAllByUserId(userId);
  }

  private decodeToken(token: string): DecodedToken {
    return jwt.verify(token, 'access_secret') as DecodedToken;
  }

  private extractUserIdFromToken(token: string): string {
    const cleanedToken = token.replace('Bearer ', '').trim();
    const decodedToken: DecodedToken = this.decodeToken(cleanedToken);

    return decodedToken.sub;
  }

  @Post()
  public createTransaction(
    @Body() transaction: Transaction,
  ): Promise<Transaction> {
    return this.transactionService.createTransaction(transaction);
  }
}
