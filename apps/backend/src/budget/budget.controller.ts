import { Body, Controller, Delete, Get, Headers, HttpException, HttpStatus, Param, Post } from '@nestjs/common';
import { BudgetService } from './budget.service';
import { ApiBody, ApiResponse } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { BudgetDto } from './dto/budget.dto';
import { AccessTokenHelperService } from '../accesstokenhelper/access-token-helper.service';

@Controller('budget')
export class BudgetController {
  constructor(
    private readonly budgetService: BudgetService,
    private readonly accessHelper: AccessTokenHelperService,
  ) {}

  @Get()
  @ApiResponse({ status: 200, description: 'Budgets successfully retrieved.', type: BudgetDto, isArray: true })
  @ApiResponse({ status: 401, description: 'Unauthorized. Access token is missing or invalid.' })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  public async findAllByAccessToken(@Headers('Authorization') accessToken: string): Promise<BudgetDto[]> {
    const userId = await this.extractUserIdOrThrow(accessToken);

    try {
      return plainToInstance(BudgetDto, await this.budgetService.findAllByUserId(userId));
    } catch (error) {
      console.error('Find all failed:', error);
      throw new HttpException((error as Error).message ?? 'An error occurred while retrieving budgets', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post()
  @ApiBody({ type: BudgetDto })
  @ApiResponse({ status: 201, description: 'Budget successfully created.', type: BudgetDto })
  @ApiResponse({ status: 401, description: 'Unauthorized. Access token is missing or invalid.' })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  public async createBudget(@Headers('Authorization') accessToken: string, @Body() budgetDto: BudgetDto): Promise<BudgetDto> {
    const userId = await this.extractUserIdOrThrow(accessToken);

    try {
      return plainToInstance(BudgetDto, await this.budgetService.createBudget(userId, budgetDto));
    } catch (error) {
      console.error('Create failed:', error);
      throw new HttpException((error as Error).message ?? 'An error occurred while creating the budget', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiResponse({ status: 204, description: 'Budget successfully deleted.' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Access token is missing or invalid.' })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  public async deleteBudget(@Headers('Authorization') accessToken: string, @Param('id') budgetId: string): Promise<void> {
    const userId = await this.extractUserIdOrThrow(accessToken);

    const budget = (await this.budgetService.findAllByUserId(userId)).find((budget) => budget.id === budgetId);

    if (!budget) {
      throw new HttpException('Budget not found', HttpStatus.NOT_FOUND);
    }

    try {
      await this.budgetService.deleteBudget(budgetId);
    } catch (error) {
      console.error('Delete failed:', error);
      throw new HttpException((error as Error).message ?? 'An error occurred while deleting the budget', HttpStatus.INTERNAL_SERVER_ERROR);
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
