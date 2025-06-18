import { Body, Controller, Delete, Get, Headers, HttpException, HttpStatus, Param, Patch, Post } from '@nestjs/common';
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
  @ApiResponse({ status: 401, description: 'Unauthorized. Access token is missing or invalid.' })
  @ApiResponse({ status: 500, description: 'Failed to retrieve saving goals.' })
  public async findSavingGoalByAccessToken(@Headers('Authorization') accessToken: string): Promise<SavingGoalDto[]> {
    const userId = await this.extractUserIdOrThrow(accessToken);

    try {
      const savingGoals = await this.service.findByUserId(userId);

      return plainToInstance(SavingGoalDto, savingGoals);
    } catch (error) {
      console.error('Error retrieving saving goals:', error);
      throw new HttpException((error as Error).message ?? 'Failed to retrieve saving goals', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post()
  @ApiBody({ type: SavingGoalDto })
  @ApiResponse({ status: 201, description: 'Saving goal successfully created.', type: SavingGoalDto })
  @ApiResponse({ status: 401, description: 'Unauthorized. Access token is missing or invalid.' })
  @ApiResponse({ status: 500, description: 'Failed to create saving goal.' })
  public async createSavingGoal(@Headers('Authorization') accessToken: string, @Body() body: SavingGoalDto): Promise<SavingGoalDto> {
    const userId = await this.extractUserIdOrThrow(accessToken);

    try {
      const savingGoal = await this.service.createSavingGoal(userId, body);

      return plainToInstance(SavingGoalDto, savingGoal);
    } catch (error) {
      console.error('Error creating saving goal:', error);
      throw new HttpException((error as Error).message ?? 'Failed to create saving goal', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiResponse({ status: 204, description: 'Saving goal successfully deleted.' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Access token is missing or invalid.' })
  @ApiResponse({ status: 404, description: 'Saving goal not found' })
  @ApiResponse({ status: 500, description: 'Failed to delete saving goal.' })
  public async deleteSavingGoal(@Headers('Authorization') accessToken: string, @Param('id') id: string): Promise<void> {
    const userId = await this.extractUserIdOrThrow(accessToken);

    const savingGoal = (await this.service.findByUserId(userId)).find((goal) => goal.id === id);

    if (!savingGoal) {
      throw new HttpException('Saving goal not found', HttpStatus.NOT_FOUND);
    }

    try {
      await this.service.deleteSavingGoal(id);
    } catch (error) {
      console.error('Error deleting saving goal:', error);
      throw new HttpException((error as Error).message ?? 'Failed to delete saving goal', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Patch(':id')
  @ApiBody({ type: SavingGoalDto })
  @ApiResponse({ status: 200, description: 'Saving goal successfully updated.', type: SavingGoalDto })
  @ApiResponse({ status: 401, description: 'Unauthorized. Access token is missing or invalid.' })
  @ApiResponse({ status: 500, description: 'Failed to update saving goal.' })
  public async editSavingGoal(
    @Headers('Authorization') accessToken: string,
    @Param('id') savingGoalId: string,
    @Body() body: SavingGoalDto,
  ): Promise<SavingGoalDto> {
    const userId = await this.extractUserIdOrThrow(accessToken);

    try {
      const savingGoal = await this.service.editSavingGoal(userId, savingGoalId, body);

      return plainToInstance(SavingGoalDto, savingGoal);
    } catch (error) {
      console.error('Error updating saving goal:', error);
      throw new HttpException((error as Error).message ?? 'Failed to update saving goal', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  private async extractUserIdOrThrow(accessToken: string): Promise<string> {
    try {
      return await this.accessHelper.extractUserIdFromToken(accessToken);
    } catch (error) {
      console.error('Error extracting user ID from token:', error);
      throw new HttpException((error as Error).message ?? 'Fehler beim Extrahieren der User-ID aus dem Token', HttpStatus.UNAUTHORIZED);
    }
  }
}
