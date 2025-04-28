import { Controller, Get } from '@nestjs/common';
import { TransactionTypeService } from './transaction-type.service';
import { TransactionTypeDto } from '../dto/transaction-types.dto';
import { ApiResponse } from '@nestjs/swagger';

@Controller('transaction-types')
export class TransactionTypeController {
  constructor(private readonly service: TransactionTypeService) {}

  @Get()
  @ApiResponse({ status: 200, description: 'Transaction types successfully retrieved.', type: TransactionTypeDto, isArray: true })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  findAll(): Promise<TransactionTypeDto[]> {
    return this.service.findAll();
  }
}
