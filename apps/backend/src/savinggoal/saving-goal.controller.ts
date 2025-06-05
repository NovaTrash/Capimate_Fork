import { Body, Controller, Delete, Get, Headers, Param, Patch, Post } from '@nestjs/common';
import { SavingGoalService } from './saving-goal.service';
import { plainToInstance } from 'class-transformer';
import { SavingGoalDto } from './dto/saving-goal.dto';
import { ApiBody, ApiResponse } from '@nestjs/swagger';
import { AccessTokenHelperService } from '../accesstokenhelper/access-token-helper.service';

@Controller('saving-goal')
export class SavingGoalController {
  constructor(
    private readonly service: SavingGoalService,
    private readonly accessHelper: AccessTokenHelperService,
  ) {}

  @Get()
  @ApiResponse({ status: 200, description: 'Saving goals successfully retrieved.', type: SavingGoalDto, isArray: true })
  @ApiResponse({ status: 500, description: 'Failed to retrieve saving goals.' })
  public async findSavingGoalByAccessToken(@Headers('Authorization') accessToken: string): Promise<SavingGoalDto[]> {
    const userId = await this.accessHelper.extractUserIdFromToken(accessToken);
    const savingGoals = await this.service.findByUserId(userId);

    return plainToInstance(SavingGoalDto, savingGoals);
  }

  @Post()
  @ApiBody({ type: SavingGoalDto })
  @ApiResponse({ status: 201, description: 'Saving goal successfully created.', type: SavingGoalDto })
  @ApiResponse({ status: 500, description: 'Failed to create saving goal.' })
  public async createSavingGoal(@Headers('Authorization') accessToken: string, @Body() body: SavingGoalDto): Promise<SavingGoalDto> {
    const userId = await this.accessHelper.extractUserIdFromToken(accessToken);
    const savingGoal = await this.service.createSavingGoal(userId, body);

    return plainToInstance(SavingGoalDto, savingGoal);
  }

  @Delete(':id')
  @ApiResponse({ status: 204, description: 'Saving goal successfully deleted.' })
  @ApiResponse({ status: 500, description: 'Failed to delete saving goal.' })
  public async deleteSavingGoal(@Headers('Authorization') accessToken: string, @Param('id') id: string): Promise<void> {
    const userId = await this.accessHelper.extractUserIdFromToken(accessToken);
    const savingGoals = await this.service.findByUserId(userId);
    const savingGoal = savingGoals.find((goal) => goal.id === id);

    if (!savingGoal) {
      throw new Error('Saving goal not found');
    }

    await this.service.deleteSavingGoal(id);
  }

  @Patch(':id')
  @ApiBody({ type: SavingGoalDto })
  @ApiResponse({ status: 200, description: 'Saving goal successfully updated.', type: SavingGoalDto })
  @ApiResponse({ status: 500, description: 'Failed to update saving goal.' })
  public async editSavingGoal(
    @Headers('Authorization') accessToken: string,
    @Param('id') savingGoalId: string,
    @Body() body: SavingGoalDto,
  ): Promise<SavingGoalDto> {
    const userId = await this.accessHelper.extractUserIdFromToken(accessToken);
    const savingGoal = await this.service.editSavingGoal(userId, savingGoalId, body);

    if (!savingGoal) {
      throw new Error('Saving goal not found or does not belong to the user');
    }

    return plainToInstance(SavingGoalDto, savingGoal);
  }
}
