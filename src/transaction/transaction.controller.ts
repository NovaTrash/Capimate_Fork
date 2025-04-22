import {
  Body,
  Controller,
  Get,
  Headers,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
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
    try {
      return jwt.verify(token, 'access_secret') as DecodedToken;
    } catch (error: unknown) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new UnauthorizedException('Access token is expired');
      }
      throw new UnauthorizedException('Invalid access token');
    }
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
