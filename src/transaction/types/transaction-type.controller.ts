import { Controller, Get, Param } from '@nestjs/common';
import { TransactionTypeService } from './transaction-type.service';

@Controller('transaction-types')
export class TransactionTypeController {
  constructor(private readonly service: TransactionTypeService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }
}
