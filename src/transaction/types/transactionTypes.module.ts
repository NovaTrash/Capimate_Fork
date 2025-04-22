import { Module } from '@nestjs/common';
import { TransactionTypeService } from './transactionType.service';
import { TransactionTypeController } from './transactionType.controller';

@Module({
  controllers: [TransactionTypeController],
  providers: [TransactionTypeService],
})
export class TransactionTypeModule {}
