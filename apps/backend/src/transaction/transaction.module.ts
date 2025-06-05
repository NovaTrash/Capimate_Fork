import { Module } from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Transaction } from './entities/transaction.entity';
import { TransactionController } from './transaction.controller';
import { AccestokenhelperModule } from '../accesstokenhelper/access-token-helper.module';

@Module({
  imports: [TypeOrmModule.forFeature([Transaction]), AccestokenhelperModule],
  providers: [TransactionService],
  controllers: [TransactionController],
  exports: [TransactionService],
})
export class TransactionModule {}
