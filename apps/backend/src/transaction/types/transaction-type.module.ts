import { Module } from '@nestjs/common';
import { TransactionType } from '../entities/transaction-type.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransactionTypeController } from './transaction-type.controller';
import { TransactionTypeService } from './transaction-type.service';

@Module({
  imports: [TypeOrmModule.forFeature([TransactionType])],
  controllers: [TransactionTypeController],
  providers: [TransactionTypeService],
  exports: [TransactionTypeService],
})
export class TransactionTypeModule {}
