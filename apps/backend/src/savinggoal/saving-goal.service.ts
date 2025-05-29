import { Injectable } from '@nestjs/common';
import { SavingGoal } from './entities/saving-goal.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SavingGoalDto } from './dto/saving-goal.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class SavingGoalService {
  constructor(
    @InjectRepository(SavingGoal)
    private readonly SavingGoalRepository: Repository<SavingGoal>,
  ) {}

  public findByUserId(userId: string): Promise<SavingGoal[]> {
    return this.SavingGoalRepository.find({ where: { user: { id: userId } } });
  }

  public createSavingGoal(userId: string, savingGoalDtoItem: SavingGoalDto): Promise<SavingGoal> {
    const newSavingGoal = new SavingGoal();

    newSavingGoal.user = { id: userId } as User;
    newSavingGoal.name = savingGoalDtoItem.name;
    newSavingGoal.targetAmount = savingGoalDtoItem.targetAmount;
    newSavingGoal.startDateTimeStamp = savingGoalDtoItem.startDate;
    newSavingGoal.endDateTimeStamp = savingGoalDtoItem.endDate;

    return this.SavingGoalRepository.save(newSavingGoal);
  }

  public async deleteSavingGoal(savingGoalId: string): Promise<void> {
    await this.SavingGoalRepository.delete(savingGoalId);
    return;
  }

  public async editSavingGoal(userId: string, savingGoalId: string, savingGoalDtoItem: SavingGoalDto): Promise<SavingGoal> {
    const existingSavingGoal = await this.SavingGoalRepository.findOne({
      where: { id: savingGoalId, user: { id: userId } },
    });

    if (!existingSavingGoal) {
      throw new Error('Saving goal not found or does not belong to the user');
    }

    existingSavingGoal.name = savingGoalDtoItem.name;
    existingSavingGoal.targetAmount = savingGoalDtoItem.targetAmount;
    existingSavingGoal.startDateTimeStamp = savingGoalDtoItem.startDate;
    existingSavingGoal.endDateTimeStamp = savingGoalDtoItem.endDate;

    return this.SavingGoalRepository.save(existingSavingGoal);
  }
}
