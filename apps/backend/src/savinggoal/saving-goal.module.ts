import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SavingGoal } from './entities/saving-goal.entity';
import { SavingGoalService } from './saving-goal.service';
import { SavingGoalController } from './saving-goal.controller';
import { AccestokenhelperModule } from '../accesstokenhelper/access-token-helper.module';

@Module({
  imports: [TypeOrmModule.forFeature([SavingGoal]), AccestokenhelperModule],
  providers: [SavingGoalService],
  controllers: [SavingGoalController],
  exports: [SavingGoalService],
})
export class SavingGoalModule {}
