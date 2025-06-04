import { Module } from '@nestjs/common';
import { BudgetService } from './budget.service';
import { BudgetController } from './budget.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Budget } from './entities/budget.entity';
import { AccestokenhelperModule } from '../accesstokenhelper/access-token-helper.module';

@Module({
  imports: [TypeOrmModule.forFeature([Budget]), AccestokenhelperModule],
  providers: [BudgetService],
  controllers: [BudgetController],
  exports: [BudgetService],
})
export class BudgetModule {}
