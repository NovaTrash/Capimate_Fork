import { Body, Controller, Get, Headers, Post } from '@nestjs/common';
import { extractUserIdFromToken } from '../helper/accesstokenhelper';
import { SavingGoalService } from './saving-goal.service';
import { plainToInstance } from 'class-transformer';
import { SavingGoalDto } from './dto/saving-goal.dto';
import { ApiBody, ApiResponse } from '@nestjs/swagger';

@Controller('saving-goal')
export class SavingGoalController {
  constructor(private readonly service: SavingGoalService) {}

  @Get()
  @ApiResponse({ status: 200, description: 'Saving goals successfully retrieved.', type: SavingGoalDto, isArray: true })
  @ApiResponse({ status: 500, description: 'Failed to retrieve saving goals.' })
  public async findSavingGoalByAccessToken(@Headers('Authorization') accessToken: string): Promise<SavingGoalDto[]> {
    const userId = extractUserIdFromToken(accessToken);
    const savingGoals = await this.service.findByUserId(userId);

    return plainToInstance(SavingGoalDto, savingGoals);
  }

  @Post()
  @ApiBody({ type: SavingGoalDto })
  @ApiResponse({ status: 201, description: 'Saving goal successfully created.', type: SavingGoalDto })
  @ApiResponse({ status: 500, description: 'Failed to create saving goal.' })
  public async createSavingGoal(@Headers('Authorization') accessToken: string, @Body() body: SavingGoalDto): Promise<SavingGoalDto> {
    const userId = extractUserIdFromToken(accessToken);
    const savingGoal = await this.service.createSavingGoal(userId, body);

    return plainToInstance(SavingGoalDto, savingGoal);
  }
}
