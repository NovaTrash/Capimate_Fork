import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SavingGoal } from './entities/saving-goal.entity';
import { SavingGoalService } from './saving-goal.service';
import { SavingGoalController } from './saving-goal.controller';

@Module({
  imports: [TypeOrmModule.forFeature([SavingGoal])],
  providers: [SavingGoalService],
  controllers: [SavingGoalController],
  exports: [SavingGoalService],
})
export class SavingGoalModule {}
