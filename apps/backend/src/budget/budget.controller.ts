import { Body, Controller, Delete, Get, Headers, Param, Post } from '@nestjs/common';
import { BudgetService } from './budget.service';
import { ApiBody, ApiResponse } from '@nestjs/swagger';
import { extractUserIdFromToken } from '../helper/accesstokenhelper';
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
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  public async findAllByAccessToken(@Headers('Authorization') accessToken: string): Promise<BudgetDto[]> {
    const userId = await this.accessHelper.extractUserIdFromToken(accessToken);
    const budgets = await this.budgetService.findAllByUserId(userId);

    return plainToInstance(BudgetDto, budgets);
  }

  @Post()
  @ApiBody({ type: BudgetDto })
  @ApiResponse({ status: 201, description: 'Budget successfully created.', type: BudgetDto })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  public async createBudget(@Headers('Authorization') accessToken: string, @Body() budgetDto: BudgetDto): Promise<BudgetDto> {
    const userId = await this.accessHelper.extractUserIdFromToken(accessToken);
    const budget = await this.budgetService.createBudget(userId, budgetDto);

    return plainToInstance(BudgetDto, budget);
  }

  @Delete(':id')
  @ApiResponse({ status: 204, description: 'Budget successfully deleted.' })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  public async deleteBudget(@Headers('Authorization') accessToken: string, @Param('id') budgetId: string): Promise<void> {
    const userId = extractUserIdFromToken(accessToken);
    const budgets = await this.budgetService.findAllByUserId(userId);
    const budget = budgets.find((b) => b.id === budgetId);

    if (!budget) {
      throw new Error('Budget not found');
    }

    await this.budgetService.deleteBudget(budgetId);
  }
}
