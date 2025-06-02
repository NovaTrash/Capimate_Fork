import { Body, Controller, Get, Headers, Post } from '@nestjs/common';
import { BudgetService } from './budget.service';
import { ApiResponse } from '@nestjs/swagger';
import { extractUserIdFromToken } from '../helper/accesstokenhelper';
import { plainToInstance } from 'class-transformer';
import { BudgetDto } from './dto/budget.dto';

@Controller('budget')
export class BudgetController {
  constructor(private readonly budgetService: BudgetService) {}

  @Get()
  @ApiResponse({ status: 200, description: 'Budgets successfully retrieved.', type: BudgetDto, isArray: true })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  public async findAllByAccessToken(@Headers('Authorization') accessToken: string): Promise<BudgetDto[]> {
    const userId = extractUserIdFromToken(accessToken);
    const budgets = await this.budgetService.findAllByUserId(userId);

    return plainToInstance(BudgetDto, budgets);
  }

  @Post()
  @ApiResponse({ status: 201, description: 'Budget successfully created.', type: BudgetDto })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  public async createBudget(@Headers('Authorization') accessToken: string, @Body() budgetDto: BudgetDto): Promise<BudgetDto> {
    const userId = extractUserIdFromToken(accessToken);
    const budget = await this.budgetService.createBudget(userId, budgetDto);

    return plainToInstance(BudgetDto, budget);
  }
}
